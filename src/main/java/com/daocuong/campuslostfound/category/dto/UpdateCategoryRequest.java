package com.daocuong.campuslostfound.category.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateCategoryRequest(
        @Size(max = 100, message = "Category name must not exceed 100 characters")
        String name,

        @Size(max = 100, message = "Category slug must not exceed 100 characters")
        @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$", message = "Category slug must be lowercase ASCII words separated by hyphens")
        String slug,

        @Size(max = 500, message = "Description must not exceed 500 characters")
        String description,

        @Size(max = 500, message = "Icon URL must not exceed 500 characters")
        String iconUrl,

        Integer sortOrder,

        Boolean active
) {
}
