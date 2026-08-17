package com.daocuong.campuslostfound.conversation.dto;

import java.time.LocalDateTime;

public record MessageResponse(
        Long id,
        Long conversationId,
        Long senderId,
        String senderName,
        ConversationUserResponse sender,
        String content,
        LocalDateTime createdAt,
        LocalDateTime readAt,
        boolean mine
) {
}
