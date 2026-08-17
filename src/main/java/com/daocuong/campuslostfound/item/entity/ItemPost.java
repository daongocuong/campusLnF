package com.daocuong.campuslostfound.item.entity;

import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.common.persistence.BaseEntity;
import com.daocuong.campuslostfound.university.entity.University;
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
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "item_posts")
public class ItemPost extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "post_type", nullable = false, length = 20)
    private PostType postType;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_status", nullable = false, length = 30)
    private ItemStatus itemStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "moderation_status", nullable = false, length = 30)
    private ModerationStatus moderationStatus;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "category_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_item_posts_category_id")
    )
    private Category category;

    @Column(name = "color", length = 80)
    private String color;

    @Column(name = "brand", length = 100)
    private String brand;

    @Column(name = "public_description", nullable = false, columnDefinition = "TEXT")
    private String publicDescription;

    @Column(name = "private_identifying_features", columnDefinition = "TEXT")
    private String privateIdentifyingFeatures;

    @Column(name = "event_time", nullable = false)
    private LocalDateTime eventTime;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "university_id",
            foreignKey = @ForeignKey(name = "fk_item_posts_university_id")
    )
    private University university;

    @Column(name = "custom_university_name", length = 150)
    private String customUniversityName;

    @Column(name = "location_detail", nullable = false, length = 255)
    private String locationDetail;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "created_by",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_item_posts_created_by")
    )
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "reviewed_by",
            foreignKey = @ForeignKey(name = "fk_item_posts_reviewed_by")
    )
    private User reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "rejection_reason", length = 1000)
    private String rejectionReason;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    @Column(name = "closed_at")
    private LocalDateTime closedAt;

    @Version
    @Column(name = "version", nullable = false)
    private Long version;

    public ItemStatus getStatus() {
        return itemStatus;
    }

    public void setStatus(ItemStatus status) {
        this.itemStatus = status;
    }
}
