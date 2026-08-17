package com.daocuong.campuslostfound.admin.dto;

import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import java.time.LocalDateTime;

public record AdminUserResponse(
        Long id,
        String email,
        String fullName,
        String campusCode,
        String phone,
        String avatarUrl,
        Role role,
        AccountStatus accountStatus,
        Boolean emailVerified,
        Integer reputationScore,
        LocalDateTime lastLoginAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
