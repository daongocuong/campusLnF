package com.daocuong.campuslostfound.matching.dto;

public record MatchScoreResult(
        int totalScore,
        MatchScoreBreakdown scoreBreakdown
) {
}
