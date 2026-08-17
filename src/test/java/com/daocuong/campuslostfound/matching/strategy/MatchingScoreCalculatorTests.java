package com.daocuong.campuslostfound.matching.strategy;

import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.matching.dto.MatchScoreResult;
import com.daocuong.campuslostfound.university.entity.University;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

class MatchingScoreCalculatorTests {

    private final MatchingScoreCalculator calculator = new MatchingScoreCalculator();

    @Test
    void sameCategory_shouldScoreThirty() {
        ItemPost source = item(1L, null, null, null, null, null, null);
        ItemPost candidate = item(1L, null, null, null, null, null, null);

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.scoreBreakdown().categoryScore()).isEqualTo(30);
    }

    @Test
    void differentCategory_shouldScoreZero() {
        ItemPost source = item(1L, null, null, null, null, null, null);
        ItemPost candidate = item(2L, null, null, null, null, null, null);

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.scoreBreakdown().categoryScore()).isZero();
    }

    @Test
    void sameNormalizedColor_shouldScoreFifteen() {
        ItemPost source = item(null, null, "\u0110en", null, null, null, null);
        ItemPost candidate = item(null, null, " \u0111en ", null, null, null, null);

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.scoreBreakdown().colorScore()).isEqualTo(15);
    }

    @Test
    void differentColor_shouldScoreZero() {
        ItemPost source = item(null, null, "black", null, null, null, null);
        ItemPost candidate = item(null, null, "brown", null, null, null, null);

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.scoreBreakdown().colorScore()).isZero();
    }

    @Test
    void sameCustomUniversityWithSimilarLocationDetail_shouldScorePositive() {
        ItemPost source = item(null, "Tầng 3 tòa A gần A305", null, null, null, null, null);
        ItemPost candidate = item(null, "Hành lang tầng 3 tòa A", null, null, null, null, null);

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.scoreBreakdown().locationScore()).isPositive();
    }

    @Test
    void differentUniversity_shouldScoreZeroForLocation() {
        ItemPost source = item(null, "Library", null, null, null, null, null);
        ItemPost candidate = item(null, "Library", null, null, null, null, null);
        source.setCustomUniversityName("University A");
        candidate.setCustomUniversityName("University B");

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.scoreBreakdown().locationScore()).isZero();
    }

    @Test
    void sameUniversityId_shouldScoreLocation() {
        University university = new University();
        university.setId(10L);
        university.setName("Dai hoc Thuy Loi");
        ItemPost source = item(null, "Library", null, null, null, null, null);
        ItemPost candidate = item(null, "Library", null, null, null, null, null);
        source.setUniversity(university);
        source.setCustomUniversityName(null);
        candidate.setUniversity(university);
        candidate.setCustomUniversityName(null);

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.scoreBreakdown().locationScore()).isEqualTo(20);
    }

    @Test
    void timeDifferenceWithinOneHour_shouldScoreTwenty() {
        LocalDateTime eventTime = LocalDateTime.of(2026, 8, 7, 10, 0);
        ItemPost source = item(null, null, null, eventTime, null, null, null);
        ItemPost candidate = item(null, null, null, eventTime.plusMinutes(45), null, null, null);

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.scoreBreakdown().timeScore()).isEqualTo(20);
    }

    @Test
    void farTime_shouldScoreLowerThanNearTime() {
        LocalDateTime eventTime = LocalDateTime.of(2026, 8, 7, 10, 0);
        ItemPost source = item(null, null, null, eventTime, null, null, null);
        ItemPost nearCandidate = item(null, null, null, eventTime.plusMinutes(30), null, null, null);
        ItemPost farCandidate = item(null, null, null, eventTime.plusDays(8), null, null, null);

        MatchScoreResult nearResult = calculator.calculate(source, nearCandidate);
        MatchScoreResult farResult = calculator.calculate(source, farCandidate);

        assertThat(farResult.scoreBreakdown().timeScore())
                .isLessThan(nearResult.scoreBreakdown().timeScore());
    }

    @Test
    void nullText_shouldNotThrowException() {
        ItemPost source = item(null, null, null, null, null, null, null);
        ItemPost candidate = item(null, null, null, null, null, null, null);

        assertThatCode(() -> calculator.calculate(source, candidate))
                .doesNotThrowAnyException();
    }

    @Test
    void totalScore_shouldRemainWithinRange() {
        ItemPost source = item(
                1L,
                "Library",
                "black",
                LocalDateTime.of(2026, 8, 7, 10, 0),
                "black leather wallet",
                "small wallet with logo",
                "brand");
        ItemPost candidate = item(
                1L,
                "Library",
                "black",
                LocalDateTime.of(2026, 8, 7, 10, 30),
                "black leather wallet",
                "small wallet with logo",
                "brand");

        MatchScoreResult result = calculator.calculate(source, candidate);

        assertThat(result.totalScore()).isBetween(0, 100);
    }

    private ItemPost item(
            Long categoryId,
            String location,
            String color,
            LocalDateTime eventTime,
            String title,
            String publicDescription,
            String brand) {
        ItemPost item = new ItemPost();
        if (categoryId != null) {
            Category category = new Category();
            category.setId(categoryId);
            item.setCategory(category);
        }
        if (location != null) {
            item.setCustomUniversityName("Test University");
            item.setLocationDetail(location);
        }
        item.setColor(color);
        item.setEventTime(eventTime);
        item.setTitle(title);
        item.setPublicDescription(publicDescription);
        item.setBrand(brand);
        return item;
    }
}
