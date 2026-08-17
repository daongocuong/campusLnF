package com.daocuong.campuslostfound.admin.controller;

import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.common.response.PageResponse;
import com.daocuong.campuslostfound.item.dto.ItemResponse;
import com.daocuong.campuslostfound.item.dto.ModerateItemRequest;
import com.daocuong.campuslostfound.item.dto.RejectItemRequest;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.service.ItemModerationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/items")
public class AdminItemModerationController {

    private final ItemModerationService itemModerationService;

    public AdminItemModerationController(ItemModerationService itemModerationService) {
        this.itemModerationService = itemModerationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ItemResponse>>> getItems(
            @RequestParam(required = false) ModerationStatus moderationStatus,
            @RequestParam(required = false) ItemStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ItemResponse> items = itemModerationService.getItems(moderationStatus, status, page, size);
        return ResponseEntity.ok(ApiResponse.success(
                "Items retrieved successfully",
                PageResponse.from(items)));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<PageResponse<ItemResponse>>> getPendingItems(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ItemResponse> items = itemModerationService.getPendingItems(page, size);
        return ResponseEntity.ok(ApiResponse.success(
                "Pending items retrieved successfully",
                PageResponse.from(items)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ItemResponse>> getItem(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item retrieved successfully",
                itemModerationService.getItem(id)));
    }

    @PatchMapping("/{id}/moderation")
    public ResponseEntity<ApiResponse<ItemResponse>> moderateItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ModerateItemRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item moderated successfully",
                itemModerationService.moderateItem(id, principal.getId(), request)));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<ItemResponse>> approveItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item approved successfully",
                itemModerationService.approveItem(id, principal.getId())));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<ItemResponse>> rejectItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody RejectItemRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item rejected successfully",
                itemModerationService.rejectItem(id, principal.getId(), request.reason())));
    }

    @PatchMapping("/{id}/hide")
    public ResponseEntity<ApiResponse<ItemResponse>> hideItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item hidden successfully",
                itemModerationService.hideItem(id, principal.getId())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        itemModerationService.deleteItem(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Item deleted permanently"));
    }
}
