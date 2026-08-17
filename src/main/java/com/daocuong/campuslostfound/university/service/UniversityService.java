package com.daocuong.campuslostfound.university.service;

import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ConflictException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.university.dto.CreateUniversityRequest;
import com.daocuong.campuslostfound.university.dto.UniversityResponse;
import com.daocuong.campuslostfound.university.dto.UpdateUniversityRequest;
import com.daocuong.campuslostfound.university.entity.University;
import com.daocuong.campuslostfound.university.repository.UniversityRepository;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UniversityService {

    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}+");
    private static final Pattern NON_SLUG_CHARS = Pattern.compile("[^a-z0-9]+");
    private static final Pattern EDGE_HYPHENS = Pattern.compile("(^-+|-+$)");

    private final UniversityRepository universityRepository;

    public UniversityService(UniversityRepository universityRepository) {
        this.universityRepository = universityRepository;
    }

    @Transactional(readOnly = true)
    public List<UniversityResponse> getActiveUniversities() {
        return universityRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UniversityResponse> getAllUniversitiesForAdmin() {
        return universityRepository.findAllByOrderByActiveDescNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public UniversityResponse createUniversity(CreateUniversityRequest request) {
        String name = requireTrimmed(request.name(), "University name is required", 150, "University name");
        String slug = resolveSlug(request.slug(), name);

        if (universityRepository.existsByName(name)) {
            throw new ConflictException("University name already exists");
        }
        if (universityRepository.existsBySlug(slug)) {
            throw new ConflictException("University slug already exists");
        }

        University university = new University();
        university.setName(name);
        university.setSlug(slug);
        university.setActive(true);

        return toResponse(universityRepository.save(university));
    }

    @Transactional
    public UniversityResponse updateUniversity(Long id, UpdateUniversityRequest request) {
        University university = universityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("University not found"));

        if (request.name() != null) {
            String name = requireTrimmed(request.name(), "University name must not be blank", 150, "University name");
            if (universityRepository.existsByNameAndIdNot(name, id)) {
                throw new ConflictException("University name already exists");
            }
            university.setName(name);
            if (request.slug() == null) {
                String generatedSlug = generateSlug(name);
                if (universityRepository.existsBySlugAndIdNot(generatedSlug, id)) {
                    throw new ConflictException("University slug already exists");
                }
                university.setSlug(generatedSlug);
            }
        }
        if (request.slug() != null) {
            String slug = requireTrimmed(request.slug(), "University slug must not be blank", 180, "University slug");
            if (universityRepository.existsBySlugAndIdNot(slug, id)) {
                throw new ConflictException("University slug already exists");
            }
            university.setSlug(slug);
        }
        if (request.active() != null) {
            university.setActive(request.active());
        }

        return toResponse(university);
    }

    @Transactional
    public UniversityResponse softDeleteUniversity(Long id) {
        University university = universityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("University not found"));
        university.setActive(false);
        return toResponse(university);
    }

    private UniversityResponse toResponse(University university) {
        return new UniversityResponse(
                university.getId(),
                university.getName(),
                university.getSlug(),
                university.getActive(),
                university.getCreatedAt(),
                university.getUpdatedAt());
    }

    private String resolveSlug(String requestedSlug, String name) {
        if (trimToNull(requestedSlug) != null) {
            return requireTrimmed(requestedSlug, "University slug is required", 180, "University slug");
        }
        return generateSlug(name);
    }

    private String generateSlug(String value) {
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replace('Đ', 'D')
                .replace('đ', 'd')
                .toLowerCase(Locale.ROOT);
        normalized = DIACRITICS.matcher(normalized).replaceAll("");
        normalized = NON_SLUG_CHARS.matcher(normalized).replaceAll("-");
        normalized = EDGE_HYPHENS.matcher(normalized).replaceAll("");
        if (normalized.isBlank()) {
            throw new BusinessException("University slug is required");
        }
        if (normalized.length() > 180) {
            return normalized.substring(0, 180).replaceAll("-+$", "");
        }
        return normalized;
    }

    private String requireTrimmed(String value, String message, int maxLength, String fieldName) {
        String trimmed = trimToNull(value);
        if (trimmed == null) {
            throw new BusinessException(message);
        }
        if (trimmed.length() > maxLength) {
            throw new BusinessException(fieldName + " must not exceed " + maxLength + " characters");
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
