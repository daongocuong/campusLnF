package com.daocuong.campuslostfound.location.controller;

import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.location.dto.LocationResponse;
import com.daocuong.campuslostfound.location.service.LocationService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<LocationResponse>>> getRootLocations() {
        return ResponseEntity.ok(ApiResponse.success(
                "Locations retrieved successfully",
                locationService.getRootLocations()));
    }

    @GetMapping("/{id}/children")
    public ResponseEntity<ApiResponse<List<LocationResponse>>> getChildren(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Location children retrieved successfully",
                locationService.getActiveChildren(id)));
    }
}
