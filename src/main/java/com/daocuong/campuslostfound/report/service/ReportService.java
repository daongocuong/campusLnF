package com.daocuong.campuslostfound.report.service;

import com.daocuong.campuslostfound.audit.entity.AuditAction;
import com.daocuong.campuslostfound.audit.service.AuditLogService;
import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ConflictException;
import com.daocuong.campuslostfound.common.exception.ForbiddenException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.mapper.ItemPostMapper;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.notification.entity.NotificationType;
import com.daocuong.campuslostfound.notification.service.NotificationService;
import com.daocuong.campuslostfound.report.dto.CreateItemReportRequest;
import com.daocuong.campuslostfound.report.dto.ReportResponse;
import com.daocuong.campuslostfound.report.dto.ReviewReportRequest;
import com.daocuong.campuslostfound.report.entity.Report;
import com.daocuong.campuslostfound.report.entity.ReportStatus;
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.mapper.UserSummaryMapper;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Objects;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {

    private static final int MAX_PAGE_SIZE = 100;

    private final ReportRepository reportRepository;
    private final ItemPostRepository itemPostRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public ReportService(
            ReportRepository reportRepository,
            ItemPostRepository itemPostRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            AuditLogService auditLogService) {
        this.reportRepository = reportRepository;
        this.itemPostRepository = itemPostRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public ReportResponse createItemReport(Long itemId, Long reporterUserId, CreateItemReportRequest request) {
        ItemPost item = itemPostRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        User reporter = getUser(reporterUserId);
        if (Objects.equals(item.getCreatedBy().getId(), reporterUserId)) {
            throw new ForbiddenException("You cannot report your own item");
        }
        if (reportRepository.existsByReporterUser_IdAndItemPost_IdAndStatus(
                reporterUserId,
                itemId,
                ReportStatus.OPEN)) {
            throw new ConflictException("You already have an open report for this item");
        }

        Report report = new Report();
        report.setReporterUser(reporter);
        report.setItemPost(item);
        report.setReason(request.reason());
        report.setDescription(trimToNull(request.description()));
        report.setStatus(ReportStatus.OPEN);

        return toResponse(reportRepository.save(report));
    }

    @Transactional(readOnly = true)
    public Page<ReportResponse> getMyReports(Long reporterUserId, int page, int size) {
        validatePageRequest(page, size);
        return reportRepository.findByReporterUser_Id(
                        reporterUserId,
                        PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<ReportResponse> getReports(ReportStatus status, int page, int size) {
        validatePageRequest(page, size);
        return reportRepository.findByOptionalStatus(
                        status,
                        PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public ReportResponse getReport(Long reportId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));
        return toResponse(report);
    }

    @Transactional
    public ReportResponse resolveReport(Long reportId, Long reviewerUserId) {
        return reviewReport(reportId, reviewerUserId, new ReviewReportRequest(ReportStatus.RESOLVED, null));
    }

    @Transactional
    public ReportResponse dismissReport(Long reportId, Long reviewerUserId) {
        return reviewReport(reportId, reviewerUserId, new ReviewReportRequest(ReportStatus.REJECTED, null));
    }

    @Transactional
    public ReportResponse reviewReport(Long reportId, Long reviewerUserId, ReviewReportRequest request) {
        ReportStatus status = request.status();
        if (status == ReportStatus.OPEN) {
            throw new BusinessException("Report review status must be IN_REVIEW, RESOLVED or REJECTED");
        }
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));
        User reviewer = getUser(reviewerUserId);
        report.setStatus(status);
        report.setReviewedBy(reviewer);
        report.setReviewedAt(LocalDateTime.now(ZoneOffset.UTC));
        report.setResolutionNote(trimToNull(request.resolutionNote()));
        auditLogService.log(
                reviewer,
                toAuditAction(status),
                "REPORT",
                report.getId(),
                "Report status changed to " + status.name());
        notifyReporter(report, status);
        return toResponse(report);
    }

    private void notifyReporter(Report report, ReportStatus status) {
        String title = "Report status changed";
        String message = "Your report status is now " + status.name() + ".";
        notificationService.createNotification(
                report.getReporterUser(),
                NotificationType.REPORT_STATUS_CHANGED,
                title,
                message,
                "REPORT",
                report.getId());
    }

    private AuditAction toAuditAction(ReportStatus status) {
        if (status == ReportStatus.IN_REVIEW) {
            return AuditAction.REPORT_IN_REVIEW;
        }
        if (status == ReportStatus.RESOLVED) {
            return AuditAction.REPORT_RESOLVED;
        }
        if (status == ReportStatus.REJECTED) {
            return AuditAction.REPORT_REJECTED;
        }
        throw new BusinessException("Unsupported report status");
    }

    private ReportResponse toResponse(Report report) {
        ItemPost item = report.getItemPost();
        return new ReportResponse(
                report.getId(),
                item == null ? null : item.getId(),
                item == null ? null : item.getTitle(),
                report.getReason(),
                report.getDescription(),
                report.getStatus(),
                report.getCreatedAt(),
                UserSummaryMapper.toSummary(report.getReporterUser()),
                item == null ? null : ItemPostMapper.toSearchResponse(item),
                report.getConversation() == null ? null : report.getConversation().getId(),
                UserSummaryMapper.toSummary(report.getReportedUser()),
                UserSummaryMapper.toSummary(report.getReviewedBy()),
                UserSummaryMapper.toSummary(report.getReviewedBy()),
                report.getReviewedAt(),
                report.getReviewedAt(),
                report.getResolutionNote(),
                report.getUpdatedAt());
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private void validatePageRequest(int page, int size) {
        if (page < 0) {
            throw new BusinessException("Page must be greater than or equal to 0");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BusinessException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
