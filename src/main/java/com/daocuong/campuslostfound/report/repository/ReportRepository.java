package com.daocuong.campuslostfound.report.repository;

import com.daocuong.campuslostfound.report.entity.Report;
import com.daocuong.campuslostfound.report.entity.ReportStatus;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReportRepository extends JpaRepository<Report, Long> {

    boolean existsByReporterUser_IdAndItemPost_IdAndStatus(
            Long reporterUserId,
            Long itemPostId,
            ReportStatus status);

    @EntityGraph(attributePaths = {"itemPost"})
    Page<Report> findByReporterUser_Id(Long reporterUserId, Pageable pageable);

    @EntityGraph(attributePaths = {"reporterUser", "itemPost", "reportedUser", "reviewedBy"})
    @Query("""
            select report
            from Report report
            where (:status is null or report.status = :status)
            """)
    Page<Report> findByOptionalStatus(@Param("status") ReportStatus status, Pageable pageable);

    long countByStatus(ReportStatus status);

    @Query("""
            select report.id
            from Report report
            where report.itemPost.id = :itemPostId
               or report.conversation.id in :conversationIds
            """)
    List<Long> findIdsByItemPostIdOrConversationIds(
            @Param("itemPostId") Long itemPostId,
            @Param("conversationIds") List<Long> conversationIds);

    @Query("""
            select report.id
            from Report report
            where report.itemPost.id = :itemPostId
            """)
    List<Long> findIdsByItemPostId(@Param("itemPostId") Long itemPostId);

    @Modifying
    @Query("""
            delete from Report report
            where report.itemPost.id = :itemPostId
               or report.conversation.id in :conversationIds
            """)
    int deleteByItemPostIdOrConversationIds(
            @Param("itemPostId") Long itemPostId,
            @Param("conversationIds") List<Long> conversationIds);

    @Modifying
    @Query("""
            delete from Report report
            where report.itemPost.id = :itemPostId
            """)
    int deleteByItemPostId(@Param("itemPostId") Long itemPostId);
}
