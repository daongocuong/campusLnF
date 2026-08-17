package com.daocuong.campuslostfound.conversation.dto;

public record StartConversationResult(
        ConversationResponse conversation,
        boolean created
) {
}
