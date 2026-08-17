package com.daocuong.campuslostfound.conversation.dto;

import jakarta.validation.constraints.NotNull;

public record StartConversationRequest(
        @NotNull(message = "Item id is required")
        Long itemId
) {
}
