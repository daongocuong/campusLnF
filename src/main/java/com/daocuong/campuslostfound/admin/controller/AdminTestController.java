package com.daocuong.campuslostfound.admin.controller;

import com.daocuong.campuslostfound.common.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminTestController {

    @GetMapping("/test")
    public ResponseEntity<ApiResponse<Void>> testAdminAccess() {
        return ResponseEntity.ok(ApiResponse.success("Admin access granted"));
    }
}
