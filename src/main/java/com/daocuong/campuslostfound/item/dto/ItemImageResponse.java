package com.daocuong.campuslostfound.item.dto;

import java.time.LocalDateTime;

public record ItemImageResponse(
        Long id,
        String url,
        String contentType,
        Long fileSize,
        String originalName,
        Integer sortOrder,
        Boolean primaryImage,
        LocalDateTime createdAt
) {
}
