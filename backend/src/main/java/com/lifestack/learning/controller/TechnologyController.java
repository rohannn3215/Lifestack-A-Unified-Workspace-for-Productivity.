package com.lifestack.learning.controller;

import com.lifestack.common.ApiResponse;
import com.lifestack.learning.dto.CreateTechnologyRequest;
import com.lifestack.learning.dto.CreateTopicRequest;
import com.lifestack.learning.dto.LearningOverviewResponse;
import com.lifestack.learning.dto.TechnologyResponse;
import com.lifestack.learning.dto.TopicResponse;
import com.lifestack.learning.dto.UpdateTechnologyRequest;
import com.lifestack.learning.service.LearningService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/technologies")
public class TechnologyController {

    private final LearningService learningService;

    public TechnologyController(LearningService learningService) {
        this.learningService = learningService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TechnologyResponse> create(@Valid @RequestBody CreateTechnologyRequest request) {
        return ApiResponse.ok(learningService.createTechnology(request), "Technology added");
    }

    @GetMapping
    public ApiResponse<LearningOverviewResponse> getAll() {
        return ApiResponse.ok(learningService.getAllTechnologies());
    }

    @GetMapping("/{id}")
    public ApiResponse<TechnologyResponse> getById(@PathVariable UUID id) {
        return ApiResponse.ok(learningService.getTechnologyById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<TechnologyResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTechnologyRequest request
    ) {
        return ApiResponse.ok(learningService.updateTechnology(id, request), "Technology updated");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        learningService.deleteTechnology(id);
        return ApiResponse.ok(null, "Technology deleted");
    }

    @PostMapping("/{id}/topics")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TopicResponse> addTopic(
            @PathVariable UUID id,
            @Valid @RequestBody CreateTopicRequest request
    ) {
        return ApiResponse.ok(learningService.addTopic(id, request), "Topic added");
    }
}
