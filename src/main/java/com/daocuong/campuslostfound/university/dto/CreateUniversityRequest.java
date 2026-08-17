package com.daocuong.campuslostfound.university.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateUniversityRequest(
        @NotBlank(message = "University name is required")
        @Size(max = 150, message = "University name must not exceed 150 characters")
        String name,

        @Size(max = 180, message = "University slug must not exceed 180 characters")
        @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$", message = "University slug must be lowercase ASCII words separated by hyphens")
        String slug
) {
}
