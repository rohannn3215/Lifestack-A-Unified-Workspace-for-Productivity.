package com.lifestack.dashboard.dto;

import java.time.LocalDate;

public record StreakDayDto(
        LocalDate date,
        long completedCount,
        int level
) {
}
