package com.daocuong.campuslostfound.university.controller;

import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.university.dto.UniversityResponse;
import com.daocuong.campuslostfound.university.service.UniversityService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/universities")
public class UniversityController {

    private final UniversityService universityService;

    public UniversityController(UniversityService universityService) {
        this.universityService = universityService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<UniversityResponse>>> getUniversities() {
        return ResponseEntity.ok(ApiResponse.success(
                "Universities retrieved successfully",
                universityService.getActiveUniversities()));
    }
}
