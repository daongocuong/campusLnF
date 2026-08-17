package com.daocuong.campuslostfound.location.dto;

import com.daocuong.campuslostfound.location.entity.LocationType;

public record LocationResponse(
        Long id,
        String name,
        String code,
        LocationType locationType,
        Long parentId,
        Boolean active
) {
}
