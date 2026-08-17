package com.daocuong.campuslostfound.admin.dto;

import com.daocuong.campuslostfound.user.entity.AccountStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateUserStatusRequest(
        @NotNull(message = "Status is required")
        AccountStatus status,

        @Size(max = 1000, message = "Reason must not exceed 1000 characters")
        String reason
) {
}
