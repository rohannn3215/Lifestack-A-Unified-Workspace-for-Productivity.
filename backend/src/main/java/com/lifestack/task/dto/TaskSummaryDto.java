package com.lifestack.task.dto;

import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskStatus;
import java.util.List;

public record TaskSummaryDto(
        long totalTasks,
        long plannedTasks,
        long completedTasks,
        long pendingTasks,
        long cancelledTasks,
        double completionPercentage
) {
    /**
     * Computes task progress excluding CANCELLED tasks from the denominator.
     */
    public static TaskSummaryDto from(List<TaskEntity> tasks) {
        long completed = tasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        long pending = tasks.stream().filter(t -> t.getStatus() == TaskStatus.PENDING).count();
        long cancelled = tasks.stream().filter(t -> t.getStatus() == TaskStatus.CANCELLED).count();
        long planned = completed + pending;
        double pct = planned == 0 ? 0.0 : Math.round((completed * 1000.0) / planned) / 10.0;
        return new TaskSummaryDto(tasks.size(), planned, completed, pending, cancelled, pct);
    }
}
