package com.daocuong.campuslostfound.conversation.controller;

import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.common.response.PageResponse;
import com.daocuong.campuslostfound.conversation.dto.ConversationResponse;
import com.daocuong.campuslostfound.conversation.dto.MessageResponse;
import com.daocuong.campuslostfound.conversation.dto.SendMessageRequest;
import com.daocuong.campuslostfound.conversation.dto.StartConversationRequest;
import com.daocuong.campuslostfound.conversation.dto.StartConversationResult;
import com.daocuong.campuslostfound.conversation.dto.UnreadConversationCountResponse;
import com.daocuong.campuslostfound.conversation.service.ConversationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {

    private final ConversationService conversationService;

    public ConversationController(ConversationService conversationService) {
        this.conversationService = conversationService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ConversationResponse>> startConversation(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody StartConversationRequest request) {
        StartConversationResult result = conversationService.startConversation(request.itemId(), principal.getId());
        HttpStatus status = result.created() ? HttpStatus.CREATED : HttpStatus.OK;
        return ResponseEntity.status(status)
                .body(ApiResponse.success("Conversation started successfully", result.conversation()));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ConversationResponse>>> getConversations(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ConversationResponse> conversations =
                conversationService.getConversations(principal.getId(), page, size);
        return ResponseEntity.ok(ApiResponse.success(
                "Conversations retrieved successfully",
                PageResponse.from(conversations)));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<UnreadConversationCountResponse>> getUnreadCount(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(
                "Unread conversation count retrieved successfully",
                conversationService.getUnreadCount(principal.getId())));
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<ApiResponse<PageResponse<MessageResponse>>> getMessages(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<MessageResponse> messages = conversationService.getMessages(id, principal.getId(), page, size);
        return ResponseEntity.ok(ApiResponse.success(
                "Messages retrieved successfully",
                PageResponse.from(messages)));
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<ApiResponse<MessageResponse>> sendMessage(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody SendMessageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Message sent successfully",
                        conversationService.sendMessage(id, principal.getId(), request.content())));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markRead(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        conversationService.markRead(id, principal.getId());
        return ResponseEntity.noContent().build();
    }
}
