package com.daocuong.campuslostfound.category.controller;

import com.daocuong.campuslostfound.category.dto.CategoryResponse;
import com.daocuong.campuslostfound.category.service.CategoryService;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(
                "Categories retrieved successfully",
                categoryService.getActiveCategories()));
    }
}
