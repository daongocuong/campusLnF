package com.daocuong.campuslostfound.admin.dto;

import com.daocuong.campuslostfound.user.entity.Role;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateUserRoleRequest(
        @NotNull(message = "Role is required")
        Role role,

        @Size(max = 1000, message = "Reason must not exceed 1000 characters")
        String reason
) {
}
