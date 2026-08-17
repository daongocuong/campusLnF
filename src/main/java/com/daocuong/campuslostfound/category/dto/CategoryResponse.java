package com.daocuong.campuslostfound.category.dto;

public record CategoryResponse(
        Long id,
        String name,
        String slug,
        String description,
        String iconUrl,
        Integer sortOrder,
        Boolean active
) {
}
