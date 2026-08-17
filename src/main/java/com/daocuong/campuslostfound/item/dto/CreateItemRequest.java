package com.daocuong.campuslostfound.item.dto;

import com.daocuong.campuslostfound.item.entity.PostType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record CreateItemRequest(
        @NotNull(message = "Post type is required")
        PostType postType,

        @NotBlank(message = "Title is required")
        @Size(max = 200, message = "Title must not exceed 200 characters")
        String title,

        @NotNull(message = "Category is required")
        Long categoryId,

        @Size(max = 80, message = "Color must not exceed 80 characters")
        String color,

        @Size(max = 100, message = "Brand must not exceed 100 characters")
        String brand,

        @NotBlank(message = "Public description is required")
        @Size(max = 5000, message = "Public description must not exceed 5000 characters")
        String publicDescription,

        @Size(max = 5000, message = "Private identifying features must not exceed 5000 characters")
        String privateIdentifyingFeatures,

        @NotNull(message = "Event time is required")
        LocalDateTime eventTime,

        @Positive(message = "University id must be positive")
        Long universityId,

        @Size(max = 150, message = "Custom university name must not exceed 150 characters")
        String customUniversityName,

        @NotBlank(message = "Location detail is required")
        @Size(max = 255, message = "Location detail must not exceed 255 characters")
        String locationDetail
) {
}
