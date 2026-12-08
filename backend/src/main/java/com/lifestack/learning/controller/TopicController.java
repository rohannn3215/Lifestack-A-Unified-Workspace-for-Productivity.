package com.lifestack.learning.controller;

import com.lifestack.common.ApiResponse;
import com.lifestack.learning.dto.TopicResponse;
import com.lifestack.learning.dto.UpdateTopicRequest;
import com.lifestack.learning.service.LearningService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/topics")
public class TopicController {

    private final LearningService learningService;

    public TopicController(LearningService learningService) {
        this.learningService = learningService;
    }

    @PatchMapping("/{id}")
    public ApiResponse<TopicResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTopicRequest request
    ) {
        return ApiResponse.ok(learningService.updateTopic(id, request), "Topic updated");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        learningService.deleteTopic(id);
        return ApiResponse.ok(null, "Topic deleted");
    }
}
