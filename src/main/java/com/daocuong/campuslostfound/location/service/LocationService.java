package com.daocuong.campuslostfound.location.service;

import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.location.dto.LocationResponse;
import com.daocuong.campuslostfound.location.entity.Location;
import com.daocuong.campuslostfound.location.repository.LocationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LocationService {

    private final LocationRepository locationRepository;

    public LocationService(LocationRepository locationRepository) {
        this.locationRepository = locationRepository;
    }

    @Transactional(readOnly = true)
    public List<LocationResponse> getRootLocations() {
        return locationRepository.findByParentIsNullAndActiveTrueOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LocationResponse> getActiveChildren(Long parentId) {
        locationRepository.findById(parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Location not found"));

        return locationRepository.findByParent_IdAndActiveTrueOrderByNameAsc(parentId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private LocationResponse toResponse(Location location) {
        Long parentId = location.getParent() == null ? null : location.getParent().getId();
        return new LocationResponse(
                location.getId(),
                location.getName(),
                location.getCode(),
                location.getLocationType(),
                parentId,
                location.getActive());
    }
}
