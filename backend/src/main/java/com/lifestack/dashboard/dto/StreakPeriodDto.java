package com.lifestack.dashboard.dto;

import java.time.LocalDate;

public record StreakPeriodDto(
        int days,
        LocalDate startDate,
        LocalDate endDate
) {
}
