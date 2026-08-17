package com.daocuong.campuslostfound.conversation.entity;

import com.daocuong.campuslostfound.common.persistence.BaseEntity;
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
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Version;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(
        name = "conversations",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_conversations_item_users",
                columnNames = {"item_post_id", "user_one_id", "user_two_id"}
        )
)
public class Conversation extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "item_post_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_conversations_item_post_id")
    )
    private ItemPost itemPost;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "user_one_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_conversations_user_one_id")
    )
    private User userOne;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "user_two_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_conversations_user_two_id")
    )
    private User userTwo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private ConversationStatus status = ConversationStatus.ACTIVE;

    @Column(name = "last_message_at")
    private LocalDateTime lastMessageAt;

    @Version
    @Column(name = "version", nullable = false)
    private Long version;
}
