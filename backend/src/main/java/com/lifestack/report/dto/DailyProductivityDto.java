package com.lifestack.report.dto;

import java.time.LocalDate;

public record DailyProductivityDto(
        LocalDate date,
        String dayLabel,
        long plannedTasks,
        long completedTasks,
        long pendingTasks,
        double completionPercentage
) {
}
