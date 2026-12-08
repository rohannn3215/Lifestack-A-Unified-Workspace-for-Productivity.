package com.lifestack.goal.service;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.common.exception.BusinessRuleException;
import com.lifestack.common.exception.ResourceNotFoundException;
import com.lifestack.goal.dto.CreateGoalRequest;
import com.lifestack.goal.dto.CreateMilestoneRequest;
import com.lifestack.goal.dto.GoalResponse;
import com.lifestack.goal.dto.MilestoneResponse;
import com.lifestack.goal.dto.UpdateGoalRequest;
import com.lifestack.goal.dto.UpdateMilestoneRequest;
import com.lifestack.goal.entity.GoalEntity;
import com.lifestack.goal.entity.GoalStatus;
import com.lifestack.goal.entity.MilestoneEntity;
import com.lifestack.goal.repository.GoalRepository;
import com.lifestack.goal.repository.MilestoneRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final MilestoneRepository milestoneRepository;
    private final CurrentUserService currentUserService;

    public GoalService(
            GoalRepository goalRepository,
            MilestoneRepository milestoneRepository,
            CurrentUserService currentUserService
    ) {
        this.goalRepository = goalRepository;
        this.milestoneRepository = milestoneRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public GoalResponse createGoal(CreateGoalRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        GoalEntity goal = new GoalEntity();
        goal.setUserId(userId);
        goal.setTitle(request.title().trim());
        goal.setDescription(request.description());
        goal.setTargetDate(request.targetDate());
        goal.setStatus(request.status() != null ? request.status() : GoalStatus.ACTIVE);
        return GoalResponse.from(goalRepository.save(goal));
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> getGoals(GoalStatus status) {
        UUID userId = currentUserService.getCurrentUserId();
        List<GoalEntity> goals = status != null
                ? goalRepository.findByUserIdAndStatusOrderByTargetDateAscCreatedAtDesc(userId, status)
                : goalRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return goals.stream().map(GoalResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public GoalResponse getGoalById(UUID id) {
        return GoalResponse.from(findOwnedGoal(id));
    }

    @Transactional
    public GoalResponse updateGoal(UUID id, UpdateGoalRequest request) {
        GoalEntity goal = findOwnedGoal(id);
        goal.setTitle(request.title().trim());
        goal.setDescription(request.description());
        goal.setTargetDate(request.targetDate());
        goal.setStatus(request.status());
        return GoalResponse.from(goalRepository.save(goal));
    }

    @Transactional
    public void deleteGoal(UUID id) {
        GoalEntity goal = findOwnedGoal(id);
        goalRepository.delete(goal);
    }

    @Transactional
    public MilestoneResponse addMilestone(UUID goalId, CreateMilestoneRequest request) {
        GoalEntity goal = findOwnedGoal(goalId);
        MilestoneEntity milestone = new MilestoneEntity();
        milestone.setGoal(goal);
        milestone.setTitle(request.title().trim());
        milestone.setWeight(request.weight() != null ? request.weight() : 1);
        milestone.setCompleted(false);
        return MilestoneResponse.from(milestoneRepository.save(milestone));
    }

    @Transactional
    public MilestoneResponse updateMilestone(UUID milestoneId, UpdateMilestoneRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        MilestoneEntity milestone = milestoneRepository.findByIdAndGoalUserId(milestoneId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found"));

        if (request.title() != null) {
            if (request.title().isBlank()) {
                throw new BusinessRuleException("Milestone title cannot be blank");
            }
            milestone.setTitle(request.title().trim());
        }
        if (request.weight() != null) {
            milestone.setWeight(request.weight());
        }
        if (request.isCompleted() != null) {
            milestone.setCompleted(request.isCompleted());
        }

        return MilestoneResponse.from(milestoneRepository.save(milestone));
    }

    @Transactional
    public void deleteMilestone(UUID milestoneId) {
        UUID userId = currentUserService.getCurrentUserId();
        MilestoneEntity milestone = milestoneRepository.findByIdAndGoalUserId(milestoneId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found"));
        milestoneRepository.delete(milestone);
    }

    private GoalEntity findOwnedGoal(UUID id) {
        UUID userId = currentUserService.getCurrentUserId();
        return goalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal not found"));
    }
}
