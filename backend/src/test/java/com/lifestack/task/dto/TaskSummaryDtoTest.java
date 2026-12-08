package com.lifestack.task.dto;

import static org.assertj.core.api.Assertions.assertThat;

import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskStatus;
import java.util.List;
import org.junit.jupiter.api.Test;

class TaskSummaryDtoTest {

    @Test
    void excludesCancelledTasksFromDenominator() {
        TaskEntity completed = taskWithStatus(TaskStatus.COMPLETED);
        TaskEntity pending = taskWithStatus(TaskStatus.PENDING);
        TaskEntity cancelled = taskWithStatus(TaskStatus.CANCELLED);

        TaskSummaryDto summary = TaskSummaryDto.from(List.of(completed, pending, cancelled));

        assertThat(summary.totalTasks()).isEqualTo(3);
        assertThat(summary.plannedTasks()).isEqualTo(2);
        assertThat(summary.completedTasks()).isEqualTo(1);
        assertThat(summary.pendingTasks()).isEqualTo(1);
        assertThat(summary.cancelledTasks()).isEqualTo(1);
        assertThat(summary.completionPercentage()).isEqualTo(50.0);
    }

    @Test
    void returnsZeroWhenAllTasksCancelledOrEmpty() {
        TaskSummaryDto emptySummary = TaskSummaryDto.from(List.of());
        assertThat(emptySummary.completionPercentage()).isEqualTo(0.0);

        TaskSummaryDto cancelledOnly = TaskSummaryDto.from(List.of(taskWithStatus(TaskStatus.CANCELLED)));
        assertThat(cancelledOnly.plannedTasks()).isZero();
        assertThat(cancelledOnly.completionPercentage()).isEqualTo(0.0);
    }

    private TaskEntity taskWithStatus(TaskStatus status) {
        TaskEntity entity = new TaskEntity();
        entity.setStatus(status);
        return entity;
    }
}
