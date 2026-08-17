package com.daocuong.campuslostfound.conversation.controller;

import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.conversation.dto.ConversationResponse;
import com.daocuong.campuslostfound.conversation.dto.StartConversationResult;
import com.daocuong.campuslostfound.conversation.service.ConversationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/items/{itemId}/conversations")
public class ItemConversationController {

    private final ConversationService conversationService;

    public ItemConversationController(ConversationService conversationService) {
        this.conversationService = conversationService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ConversationResponse>> startConversation(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long itemId) {
        StartConversationResult result = conversationService.startConversation(itemId, principal.getId());
        HttpStatus status = result.created() ? HttpStatus.CREATED : HttpStatus.OK;
        return ResponseEntity.status(status)
                .body(ApiResponse.success("Conversation started successfully", result.conversation()));
    }
}
