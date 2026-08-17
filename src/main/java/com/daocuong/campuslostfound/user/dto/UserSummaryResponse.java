package com.daocuong.campuslostfound.user.dto;

public record UserSummaryResponse(
        Long id,
        String fullName,
        String campusCode,
        String avatarUrl
) {
}
