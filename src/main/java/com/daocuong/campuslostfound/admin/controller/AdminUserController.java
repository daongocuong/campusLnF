package com.daocuong.campuslostfound.admin.controller;

import com.daocuong.campuslostfound.admin.dto.AdminDashboardResponse;
import com.daocuong.campuslostfound.admin.dto.AdminUserResponse;
import com.daocuong.campuslostfound.admin.dto.UpdateUserRoleRequest;
import com.daocuong.campuslostfound.admin.dto.UpdateUserStatusRequest;
import com.daocuong.campuslostfound.admin.service.AdminUserService;
import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.common.response.PageResponse;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PageResponse<AdminUserResponse>>> getUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) AccountStatus accountStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<AdminUserResponse> users = adminUserService.getUsers(keyword, role, accountStatus, page, size);
        return ResponseEntity.ok(ApiResponse.success(
                "Users retrieved successfully",
                PageResponse.from(users)));
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<AdminUserResponse>> getUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(
                "User retrieved successfully",
                adminUserService.getUser(userId)));
    }

    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<ApiResponse<AdminUserResponse>> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "User status updated successfully",
                adminUserService.updateStatus(userId, principal.getId(), request)));
    }

    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<ApiResponse<AdminUserResponse>> updateRole(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserRoleRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "User role updated successfully",
                adminUserService.updateRole(userId, principal.getId(), request)));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success(
                "Dashboard retrieved successfully",
                adminUserService.getDashboard()));
    }
}
