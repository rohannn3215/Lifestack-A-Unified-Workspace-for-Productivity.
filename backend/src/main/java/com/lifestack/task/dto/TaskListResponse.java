package com.lifestack.task.dto;

import java.util.List;

public record TaskListResponse(
        List<TaskResponse> tasks,
        TaskSummaryDto summary
) {
}
