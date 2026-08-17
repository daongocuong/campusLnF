package com.daocuong.campuslostfound.conversation.dto;

public record ConversationLastMessageResponse(
        String content,
        Long senderId
) {
}
