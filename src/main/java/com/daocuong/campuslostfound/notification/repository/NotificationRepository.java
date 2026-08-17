package com.daocuong.campuslostfound.notification.repository;

import com.daocuong.campuslostfound.notification.entity.Notification;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    Page<Notification> findByRecipientUser_Id(Long recipientUserId, Pageable pageable);

    long countByRecipientUser_IdAndReadFalse(Long recipientUserId);

    Optional<Notification> findByIdAndRecipientUser_Id(Long id, Long recipientUserId);

    List<Notification> findByRecipientUser_IdAndReadFalse(Long recipientUserId);

    Optional<Notification> findByDedupKey(String dedupKey);

    @Modifying
    @Query("""
            delete from Notification notification
            where notification.referenceType = :referenceType
              and notification.referenceId = :referenceId
            """)
    int deleteByReference(
            @Param("referenceType") String referenceType,
            @Param("referenceId") Long referenceId);

    @Modifying
    @Query("""
            delete from Notification notification
            where notification.referenceType = :referenceType
              and notification.referenceId in :referenceIds
            """)
    int deleteByReferenceIds(
            @Param("referenceType") String referenceType,
            @Param("referenceIds") List<Long> referenceIds);
}
