package com.daocuong.campuslostfound.user.mapper;

import com.daocuong.campuslostfound.user.dto.UserSummaryResponse;
import com.daocuong.campuslostfound.user.entity.User;

public final class UserSummaryMapper {

    private UserSummaryMapper() {
    }

    public static UserSummaryResponse toSummary(User user) {
        if (user == null) {
            return null;
        }
        return new UserSummaryResponse(
                user.getId(),
                user.getFullName(),
                user.getCampusCode(),
                user.getAvatarUrl());
    }
}
