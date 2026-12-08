package com.lifestack.dashboard.dto;

import java.time.LocalDate;
import java.util.List;

public record StreakSummaryDto(
        int currentStreakDays,
        int maxStreakDays,
        LocalDate maxStreakStart,
        LocalDate maxStreakEnd,
        int totalActiveDays,
        List<StreakDayDto> calendarDays,
        List<StreakPeriodDto> streakHistory
) {
}
