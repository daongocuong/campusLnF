package com.daocuong.campuslostfound.auth.dto;

import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;

public record CurrentUserResponse(
        Long id,
        String email,
        String fullName,
        String campusCode,
        Role role,
        AccountStatus accountStatus
) {
}
