package com.daocuong.campuslostfound.university.dto;

import java.time.LocalDateTime;

public record UniversityResponse(
        Long id,
        String name,
        String slug,
        Boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
