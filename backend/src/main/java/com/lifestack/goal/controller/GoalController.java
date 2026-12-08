package com.lifestack.goal.controller;

import com.lifestack.common.ApiResponse;
import com.lifestack.goal.dto.CreateGoalRequest;
import com.lifestack.goal.dto.CreateMilestoneRequest;
import com.lifestack.goal.dto.GoalResponse;
import com.lifestack.goal.dto.MilestoneResponse;
import com.lifestack.goal.dto.UpdateGoalRequest;
import com.lifestack.goal.entity.GoalStatus;
import com.lifestack.goal.service.GoalService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/goals")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<GoalResponse> create(@Valid @RequestBody CreateGoalRequest request) {
        return ApiResponse.ok(goalService.createGoal(request), "Goal created");
    }

    @GetMapping
    public ApiResponse<List<GoalResponse>> getGoals(@RequestParam(required = false) GoalStatus status) {
        return ApiResponse.ok(goalService.getGoals(status));
    }

    @GetMapping("/{id}")
    public ApiResponse<GoalResponse> getById(@PathVariable UUID id) {
        return ApiResponse.ok(goalService.getGoalById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<GoalResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateGoalRequest request
    ) {
        return ApiResponse.ok(goalService.updateGoal(id, request), "Goal updated");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        goalService.deleteGoal(id);
        return ApiResponse.ok(null, "Goal deleted");
    }

    @PostMapping("/{id}/milestones")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<MilestoneResponse> addMilestone(
            @PathVariable UUID id,
            @Valid @RequestBody CreateMilestoneRequest request
    ) {
        return ApiResponse.ok(goalService.addMilestone(id, request), "Milestone added");
    }
}
