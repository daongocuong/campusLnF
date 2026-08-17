package com.daocuong.campuslostfound.matching.dto;

public record MatchScoreBreakdown(
        int categoryScore,
        int colorScore,
        int locationScore,
        int timeScore,
        int textScore
) {
}
