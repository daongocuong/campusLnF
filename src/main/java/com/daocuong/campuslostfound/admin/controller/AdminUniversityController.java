package com.daocuong.campuslostfound.admin.controller;

import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.university.dto.CreateUniversityRequest;
import com.daocuong.campuslostfound.university.dto.UniversityResponse;
import com.daocuong.campuslostfound.university.dto.UpdateUniversityRequest;
import com.daocuong.campuslostfound.university.service.UniversityService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/universities")
public class AdminUniversityController {

    private final UniversityService universityService;

    public AdminUniversityController(UniversityService universityService) {
        this.universityService = universityService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<UniversityResponse>>> getUniversities() {
        return ResponseEntity.ok(ApiResponse.success(
                "Universities retrieved successfully",
                universityService.getAllUniversitiesForAdmin()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<UniversityResponse>> createUniversity(
            @Valid @RequestBody CreateUniversityRequest request) {
        UniversityResponse response = universityService.createUniversity(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("University created successfully", response));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<UniversityResponse>> updateUniversity(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUniversityRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "University updated successfully",
                universityService.updateUniversity(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<UniversityResponse>> deleteUniversity(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "University deleted successfully",
                universityService.softDeleteUniversity(id)));
    }
}
