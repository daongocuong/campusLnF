package com.daocuong.campuslostfound.report.entity;

import com.daocuong.campuslostfound.common.persistence.BaseEntity;
import com.daocuong.campuslostfound.conversation.entity.Conversation;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "reports")
public class Report extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "reporter_user_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_reports_reporter_user_id")
    )
    private User reporterUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "item_post_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_reports_item_post_id")
    )
    private ItemPost itemPost;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "conversation_id",
            foreignKey = @ForeignKey(name = "fk_reports_conversation_id")
    )
    private Conversation conversation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "reported_user_id",
            foreignKey = @ForeignKey(name = "fk_reports_reported_user_id")
    )
    private User reportedUser;

    @Enumerated(EnumType.STRING)
    @Column(name = "reason", nullable = false, length = 60)
    private ReportReason reason;

    @Column(name = "description", length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private ReportStatus status = ReportStatus.OPEN;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "reviewed_by",
            foreignKey = @ForeignKey(name = "fk_reports_reviewed_by")
    )
    private User reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "resolution_note", length = 1000)
    private String resolutionNote;

    @Version
    @Column(name = "version", nullable = false)
    private Long version;
}
