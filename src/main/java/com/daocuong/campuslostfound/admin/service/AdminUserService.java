package com.daocuong.campuslostfound.admin.service;

import com.daocuong.campuslostfound.admin.dto.AdminDashboardResponse;
import com.daocuong.campuslostfound.admin.dto.AdminUserResponse;
import com.daocuong.campuslostfound.admin.dto.UpdateUserRoleRequest;
import com.daocuong.campuslostfound.admin.dto.UpdateUserStatusRequest;
import com.daocuong.campuslostfound.audit.entity.AuditAction;
import com.daocuong.campuslostfound.audit.service.AuditLogService;
import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ConflictException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.conversation.repository.ConversationRepository;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.report.entity.ReportStatus;
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import java.util.Objects;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminUserService {

    private static final int MAX_PAGE_SIZE = 100;

    private final UserRepository userRepository;
    private final ItemPostRepository itemPostRepository;
    private final ReportRepository reportRepository;
    private final ConversationRepository conversationRepository;
    private final AuditLogService auditLogService;

    public AdminUserService(
            UserRepository userRepository,
            ItemPostRepository itemPostRepository,
            ReportRepository reportRepository,
            ConversationRepository conversationRepository,
            AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.itemPostRepository = itemPostRepository;
        this.reportRepository = reportRepository;
        this.conversationRepository = conversationRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public Page<AdminUserResponse> getUsers(
            String keyword,
            Role role,
            AccountStatus accountStatus,
            int page,
            int size) {
        validatePageRequest(page, size);
        return userRepository.findByFilters(
                        trimToNull(keyword),
                        role,
                        accountStatus,
                        PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public AdminUserResponse getUser(Long userId) {
        return toResponse(getUserOrThrow(userId));
    }

    @Transactional
    public AdminUserResponse updateStatus(Long targetUserId, Long actorUserId, UpdateUserStatusRequest request) {
        AccountStatus requestedStatus = request.status();
        if (requestedStatus != AccountStatus.ACTIVE && requestedStatus != AccountStatus.SUSPENDED) {
            throw new BusinessException("Status must be ACTIVE or SUSPENDED");
        }
        User actor = getUserOrThrow(actorUserId);
        User target = getUserOrThrow(targetUserId);
        if (Objects.equals(actorUserId, targetUserId) && requestedStatus == AccountStatus.SUSPENDED) {
            throw new ConflictException("Admin cannot suspend their own account");
        }
        if (target.getRole() == Role.ADMIN
                && target.getAccountStatus() == AccountStatus.ACTIVE
                && requestedStatus == AccountStatus.SUSPENDED
                && userRepository.countByRoleAndAccountStatus(Role.ADMIN, AccountStatus.ACTIVE) <= 1) {
            throw new ConflictException("Cannot suspend the last active admin");
        }

        AccountStatus oldStatus = target.getAccountStatus();
        target.setAccountStatus(requestedStatus);
        if (oldStatus != requestedStatus) {
            auditLogService.log(
                    actor,
                    requestedStatus == AccountStatus.SUSPENDED
                            ? AuditAction.USER_SUSPENDED
                            : AuditAction.USER_ACTIVATED,
                    "USER",
                    target.getId(),
                    "User status changed to " + requestedStatus.name() + reasonSuffix(request.reason()));
        }
        return toResponse(target);
    }

    @Transactional
    public AdminUserResponse updateRole(Long targetUserId, Long actorUserId, UpdateUserRoleRequest request) {
        Role requestedRole = request.role();
        if (requestedRole == Role.ADMIN) {
            throw new BusinessException("Admin role cannot be assigned through this endpoint");
        }
        User actor = getUserOrThrow(actorUserId);
        User target = getUserOrThrow(targetUserId);
        if (Objects.equals(actorUserId, targetUserId)) {
            throw new ConflictException("Admin cannot change their own role");
        }
        if (target.getRole() == Role.ADMIN
                && target.getAccountStatus() == AccountStatus.ACTIVE
                && userRepository.countByRoleAndAccountStatus(Role.ADMIN, AccountStatus.ACTIVE) <= 1) {
            throw new ConflictException("Cannot remove the last active admin");
        }

        Role oldRole = target.getRole();
        target.setRole(requestedRole);
        if (oldRole != requestedRole) {
            auditLogService.log(
                    actor,
                    AuditAction.USER_ROLE_CHANGED,
                    "USER",
                    target.getId(),
                    "User role changed from " + oldRole.name() + " to " + requestedRole.name()
                            + reasonSuffix(request.reason()));
        }
        return toResponse(target);
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {
        return new AdminDashboardResponse(
                userRepository.count(),
                userRepository.countByRole(Role.STAFF),
                itemPostRepository.countByItemStatus(ItemStatus.ACTIVE),
                itemPostRepository.countByItemStatus(ItemStatus.RESOLVED),
                itemPostRepository.countByItemStatus(ItemStatus.CLOSED),
                itemPostRepository.countByModerationStatus(ModerationStatus.HIDDEN),
                reportRepository.countByStatus(ReportStatus.OPEN),
                conversationRepository.count());
    }

    private AdminUserResponse toResponse(User user) {
        return new AdminUserResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getCampusCode(),
                user.getPhone(),
                user.getAvatarUrl(),
                user.getRole(),
                user.getAccountStatus(),
                user.getEmailVerified(),
                user.getReputationScore(),
                user.getLastLoginAt(),
                user.getCreatedAt(),
                user.getUpdatedAt());
    }

    private User getUserOrThrow(Long userId) {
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

    private String reasonSuffix(String reason) {
        String trimmed = trimToNull(reason);
        return trimmed == null ? "" : ". Reason: " + trimmed;
    }
}
