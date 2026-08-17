package com.daocuong.campuslostfound.item.controller;

import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.common.response.PageResponse;
import com.daocuong.campuslostfound.item.dto.CreateItemRequest;
import com.daocuong.campuslostfound.item.dto.ItemResponse;
import com.daocuong.campuslostfound.item.dto.ItemSearchResponse;
import com.daocuong.campuslostfound.item.dto.UpdateItemRequest;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import com.daocuong.campuslostfound.item.service.ItemService;
import com.daocuong.campuslostfound.matching.dto.ItemMatchResponse;
import com.daocuong.campuslostfound.matching.service.ItemMatchingService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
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
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;
    private final ItemMatchingService itemMatchingService;

    public ItemController(ItemService itemService, ItemMatchingService itemMatchingService) {
        this.itemService = itemService;
        this.itemMatchingService = itemMatchingService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ItemResponse>> createItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateItemRequest request) {
        ItemResponse response = itemService.createItem(request, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Item created successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ItemResponse>> getItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item retrieved successfully",
                itemService.getItem(id, principal.getId(), principal.getRole())));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<ItemSearchResponse>>> searchItems(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) PostType postType,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long universityId,
            @RequestParam(required = false) ItemStatus status,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort) {
        Page<ItemSearchResponse> items = itemService.searchItems(
                keyword,
                postType,
                categoryId,
                universityId,
                status,
                fromDate,
                toDate,
                page,
                size,
                sort);
        return ResponseEntity.ok(ApiResponse.success(
                "Items searched successfully",
                PageResponse.from(items)));
    }

    @GetMapping("/{itemId}/matches")
    public ResponseEntity<ApiResponse<PageResponse<ItemMatchResponse>>> getMatches(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long itemId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item matches retrieved successfully",
                itemMatchingService.findMatches(itemId, principal.getId(), page, size)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<PageResponse<ItemResponse>>> getMyItems(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) PostType postType,
            @RequestParam(required = false) ItemStatus status,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        Page<ItemResponse> items = itemService.getMyItems(principal.getId(), postType, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(
                "My items retrieved successfully",
                PageResponse.from(items)));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<ItemResponse>> updateItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateItemRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item updated successfully",
                itemService.updateItem(id, request, principal.getId())));
    }

    @PatchMapping("/{id}/close")
    public ResponseEntity<ApiResponse<ItemResponse>> closeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item closed successfully",
                itemService.closeItem(id, principal.getId())));
    }

    @PatchMapping("/{id}/resolve")
    public ResponseEntity<ApiResponse<ItemResponse>> resolveItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Item resolved successfully",
                itemService.resolveItem(id, principal.getId())));
    }
}
