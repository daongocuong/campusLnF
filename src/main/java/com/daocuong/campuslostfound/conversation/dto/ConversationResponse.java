package com.daocuong.campuslostfound.conversation.dto;

import com.daocuong.campuslostfound.conversation.entity.ConversationStatus;
import java.time.LocalDateTime;

public record ConversationResponse(
        Long id,
        ConversationStatus status,
        ConversationItemResponse item,
        ConversationUserResponse otherUser,
        ConversationUserResponse otherParticipant,
        ConversationLastMessageResponse lastMessage,
        LocalDateTime lastMessageAt,
        long unreadCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
