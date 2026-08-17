package com.daocuong.campuslostfound.category.service;

import com.daocuong.campuslostfound.category.dto.CategoryResponse;
import com.daocuong.campuslostfound.category.dto.CreateCategoryRequest;
import com.daocuong.campuslostfound.category.dto.UpdateCategoryRequest;
import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.category.repository.CategoryRepository;
import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ConflictException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getActiveCategories() {
        return categoryRepository.findByActiveTrueOrderBySortOrderAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CategoryResponse createCategory(CreateCategoryRequest request) {
        String name = requireTrimmed(request.name(), "Category name is required");
        String slug = requireTrimmed(request.slug(), "Category slug is required");

        if (categoryRepository.existsByName(name)) {
            throw new ConflictException("Category name already exists");
        }
        if (categoryRepository.existsBySlug(slug)) {
            throw new ConflictException("Category slug already exists");
        }

        Category category = new Category();
        category.setName(name);
        category.setSlug(slug);
        category.setDescription(trimToNull(request.description()));
        category.setIconUrl(trimToNull(request.iconUrl()));
        category.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        category.setActive(true);

        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse updateCategory(Long id, UpdateCategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        if (request.name() != null) {
            String name = requireTrimmed(request.name(), "Category name must not be blank");
            if (categoryRepository.existsByNameAndIdNot(name, id)) {
                throw new ConflictException("Category name already exists");
            }
            category.setName(name);
        }
        if (request.slug() != null) {
            String slug = requireTrimmed(request.slug(), "Category slug must not be blank");
            if (categoryRepository.existsBySlugAndIdNot(slug, id)) {
                throw new ConflictException("Category slug already exists");
            }
            category.setSlug(slug);
        }
        if (request.description() != null) {
            category.setDescription(trimToNull(request.description()));
        }
        if (request.iconUrl() != null) {
            category.setIconUrl(trimToNull(request.iconUrl()));
        }
        if (request.sortOrder() != null) {
            category.setSortOrder(request.sortOrder());
        }
        if (request.active() != null) {
            category.setActive(request.active());
        }

        return toResponse(category);
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getIconUrl(),
                category.getSortOrder(),
                category.getActive());
    }

    private String requireTrimmed(String value, String message) {
        String trimmed = trimToNull(value);
        if (trimmed == null) {
            throw new BusinessException(message);
        }
        return trimmed;
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
