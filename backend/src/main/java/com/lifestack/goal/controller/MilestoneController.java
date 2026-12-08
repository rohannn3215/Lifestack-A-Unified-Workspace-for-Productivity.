package com.lifestack.goal.controller;

import com.lifestack.common.ApiResponse;
import com.lifestack.goal.dto.MilestoneResponse;
import com.lifestack.goal.dto.UpdateMilestoneRequest;
import com.lifestack.goal.service.GoalService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/milestones")
public class MilestoneController {

    private final GoalService goalService;

    public MilestoneController(GoalService goalService) {
        this.goalService = goalService;
    }

    @PatchMapping("/{id}")
    public ApiResponse<MilestoneResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateMilestoneRequest request
    ) {
        return ApiResponse.ok(goalService.updateMilestone(id, request), "Milestone updated");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        goalService.deleteMilestone(id);
        return ApiResponse.ok(null, "Milestone deleted");
    }
}
