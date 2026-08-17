package com.daocuong.campuslostfound.matching.strategy;

import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.matching.dto.MatchScoreBreakdown;
import com.daocuong.campuslostfound.matching.dto.MatchScoreResult;
import java.text.Normalizer;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class MatchingScoreCalculator {

    private static final int CATEGORY_MAX_SCORE = 30;
    private static final int COLOR_MAX_SCORE = 15;
    private static final int LOCATION_MAX_SCORE = 20;
    private static final int LOCATION_UNIVERSITY_BASE_SCORE = 16;
    private static final int TEXT_MAX_SCORE = 15;
    private static final Pattern TOKEN_SEPARATOR = Pattern.compile("[^\\p{L}\\p{N}]+");
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");
    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}+");

    public MatchScoreResult calculate(ItemPost source, ItemPost candidate) {
        int categoryScore = calculateCategoryScore(source, candidate);
        int colorScore = calculateColorScore(source, candidate);
        int locationScore = calculateLocationScore(source, candidate);
        int timeScore = calculateTimeScore(source, candidate);
        int textScore = calculateTextScore(source, candidate);
        int totalScore = clamp(categoryScore + colorScore + locationScore + timeScore + textScore, 0, 100);

        return new MatchScoreResult(
                totalScore,
                new MatchScoreBreakdown(categoryScore, colorScore, locationScore, timeScore, textScore));
    }

    int calculateCategoryScore(ItemPost source, ItemPost candidate) {
        if (source == null || candidate == null || source.getCategory() == null || candidate.getCategory() == null) {
            return 0;
        }
        return source.getCategory().getId() != null
                && source.getCategory().getId().equals(candidate.getCategory().getId())
                ? CATEGORY_MAX_SCORE
                : 0;
    }

    int calculateColorScore(ItemPost source, ItemPost candidate) {
        String sourceColor = normalizeComparableText(source == null ? null : source.getColor());
        String candidateColor = normalizeComparableText(candidate == null ? null : candidate.getColor());
        if (sourceColor == null || candidateColor == null) {
            return 0;
        }
        return sourceColor.equals(candidateColor) ? COLOR_MAX_SCORE : 0;
    }

    int calculateLocationScore(ItemPost source, ItemPost candidate) {
        if (source == null || candidate == null) {
            return 0;
        }

        Long sourceUniversityId = source.getUniversity() == null ? null : source.getUniversity().getId();
        Long candidateUniversityId = candidate.getUniversity() == null ? null : candidate.getUniversity().getId();
        if (sourceUniversityId != null && candidateUniversityId != null) {
            return sourceUniversityId.equals(candidateUniversityId)
                    ? scoreMatchedUniversityLocation(source, candidate)
                    : 0;
        }

        String sourceUniversityName = normalizeComparableText(universityName(source));
        String candidateUniversityName = normalizeComparableText(universityName(candidate));
        if (sourceUniversityName == null || candidateUniversityName == null) {
            return 0;
        }
        return sourceUniversityName.equals(candidateUniversityName)
                ? scoreMatchedUniversityLocation(source, candidate)
                : 0;
    }

    int calculateTimeScore(ItemPost source, ItemPost candidate) {
        LocalDateTime sourceTime = source == null ? null : source.getEventTime();
        LocalDateTime candidateTime = candidate == null ? null : candidate.getEventTime();
        if (sourceTime == null || candidateTime == null) {
            return 0;
        }

        Duration difference = Duration.between(sourceTime, candidateTime).abs();
        if (difference.compareTo(Duration.ofHours(1)) <= 0) {
            return 20;
        }
        if (difference.compareTo(Duration.ofHours(6)) <= 0) {
            return 18;
        }
        if (difference.compareTo(Duration.ofHours(24)) <= 0) {
            return 15;
        }
        if (difference.compareTo(Duration.ofDays(3)) <= 0) {
            return 10;
        }
        if (difference.compareTo(Duration.ofDays(7)) <= 0) {
            return 5;
        }
        return 0;
    }

    int calculateTextScore(ItemPost source, ItemPost candidate) {
        Set<String> sourceTokens = tokenize(searchableText(source));
        Set<String> candidateTokens = tokenize(searchableText(candidate));
        if (sourceTokens.isEmpty() || candidateTokens.isEmpty()) {
            return 0;
        }

        Set<String> union = new HashSet<>(sourceTokens);
        union.addAll(candidateTokens);
        if (union.isEmpty()) {
            return 0;
        }

        Set<String> intersection = new HashSet<>(sourceTokens);
        intersection.retainAll(candidateTokens);
        double similarity = (double) intersection.size() / union.size();
        return clamp((int) Math.round(similarity * TEXT_MAX_SCORE), 0, TEXT_MAX_SCORE);
    }

    private String searchableText(ItemPost item) {
        if (item == null) {
            return "";
        }
        return String.join(" ",
                nullToBlank(item.getTitle()),
                nullToBlank(item.getPublicDescription()),
                nullToBlank(item.getBrand()),
                nullToBlank(item.getLocationDetail()));
    }

    private int scoreMatchedUniversityLocation(ItemPost source, ItemPost candidate) {
        int detailScore = clamp(
                (int) Math.round(tokenSimilarity(source.getLocationDetail(), candidate.getLocationDetail())
                        * (LOCATION_MAX_SCORE - LOCATION_UNIVERSITY_BASE_SCORE)),
                0,
                LOCATION_MAX_SCORE - LOCATION_UNIVERSITY_BASE_SCORE);
        return LOCATION_UNIVERSITY_BASE_SCORE + detailScore;
    }

    private double tokenSimilarity(String first, String second) {
        Set<String> firstTokens = tokenize(first);
        Set<String> secondTokens = tokenize(second);
        if (firstTokens.isEmpty() || secondTokens.isEmpty()) {
            return 0;
        }
        if (firstTokens.equals(secondTokens)) {
            return 1;
        }

        Set<String> union = new HashSet<>(firstTokens);
        union.addAll(secondTokens);
        Set<String> intersection = new HashSet<>(firstTokens);
        intersection.retainAll(secondTokens);
        return union.isEmpty() ? 0 : (double) intersection.size() / union.size();
    }

    private String universityName(ItemPost item) {
        if (item.getUniversity() != null) {
            return item.getUniversity().getName();
        }
        return item.getCustomUniversityName();
    }

    private Set<String> tokenize(String text) {
        String normalizedText = normalizeComparableText(text);
        if (normalizedText == null) {
            return Set.of();
        }
        Set<String> tokens = new HashSet<>();
        Arrays.stream(TOKEN_SEPARATOR.split(normalizedText))
                .filter(StringUtils::hasText)
                .forEach(tokens::add);
        return tokens;
    }

    private String normalizeComparableText(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replace('Đ', 'D')
                .replace('đ', 'd')
                .trim()
                .toLowerCase(Locale.ROOT);
        normalized = DIACRITICS.matcher(normalized).replaceAll("");
        normalized = WHITESPACE.matcher(normalized).replaceAll(" ");
        return normalized.isBlank() ? null : normalized;
    }

    private String nullToBlank(String value) {
        return value == null ? "" : value;
    }

    private int clamp(int value, int min, int max) {
        return Math.max(min, Math.min(max, value));
    }
}
