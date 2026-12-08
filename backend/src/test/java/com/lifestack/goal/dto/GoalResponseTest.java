package com.lifestack.goal.dto;

import static org.assertj.core.api.Assertions.assertThat;

import com.lifestack.goal.entity.GoalEntity;
import com.lifestack.goal.entity.GoalStatus;
import com.lifestack.goal.entity.MilestoneEntity;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class GoalResponseTest {

    @Test
    void computesWeightedProgressAcrossMilestones() {
        GoalEntity goal = new GoalEntity();
        goal.setId(UUID.randomUUID());
        goal.setTitle("Master Distributed Systems");
        goal.setStatus(GoalStatus.ACTIVE);

        MilestoneEntity m1 = new MilestoneEntity();
        m1.setId(UUID.randomUUID());
        m1.setGoal(goal);
        m1.setTitle("Read DDIA");
        m1.setWeight(3);
        m1.setCompleted(true);

        MilestoneEntity m2 = new MilestoneEntity();
        m2.setId(UUID.randomUUID());
        m2.setGoal(goal);
        m2.setTitle("Build Raft");
        m2.setWeight(7);
        m2.setCompleted(false);

        goal.getMilestones().add(m1);
        goal.getMilestones().add(m2);

        GoalResponse response = GoalResponse.from(goal);

        assertThat(response.completedWeight()).isEqualTo(3);
        assertThat(response.totalWeight()).isEqualTo(10);
        assertThat(response.progressPercentage()).isEqualTo(30.0);
    }

    @Test
    void handlesGoalWithoutMilestonesGracefully() {
        GoalEntity goal = new GoalEntity();
        goal.setId(UUID.randomUUID());
        goal.setTitle("New Goal");
        goal.setStatus(GoalStatus.ACTIVE);

        GoalResponse response = GoalResponse.from(goal);

        assertThat(response.totalMilestones()).isZero();
        assertThat(response.totalWeight()).isZero();
        assertThat(response.progressPercentage()).isEqualTo(0.0);
    }
}
