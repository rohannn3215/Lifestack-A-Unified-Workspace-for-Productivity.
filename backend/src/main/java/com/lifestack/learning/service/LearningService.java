package com.lifestack.learning.service;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.common.exception.BusinessRuleException;
import com.lifestack.common.exception.ResourceNotFoundException;
import com.lifestack.learning.dto.CreateTechnologyRequest;
import com.lifestack.learning.dto.CreateTopicRequest;
import com.lifestack.learning.dto.LearningOverviewResponse;
import com.lifestack.learning.dto.TechnologyResponse;
import com.lifestack.learning.dto.TopicResponse;
import com.lifestack.learning.dto.UpdateTechnologyRequest;
import com.lifestack.learning.dto.UpdateTopicRequest;
import com.lifestack.learning.entity.TechnologyEntity;
import com.lifestack.learning.entity.TechnologyLevel;
import com.lifestack.learning.entity.TechnologyTopicEntity;
import com.lifestack.learning.entity.TopicStatus;
import com.lifestack.learning.repository.TechnologyRepository;
import com.lifestack.learning.repository.TechnologyTopicRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LearningService {

    private final TechnologyRepository technologyRepository;
    private final TechnologyTopicRepository topicRepository;
    private final CurrentUserService currentUserService;

    public LearningService(
            TechnologyRepository technologyRepository,
            TechnologyTopicRepository topicRepository,
            CurrentUserService currentUserService
    ) {
        this.technologyRepository = technologyRepository;
        this.topicRepository = topicRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public TechnologyResponse createTechnology(CreateTechnologyRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        String name = request.name().trim();
        if (technologyRepository.existsByUserIdAndNameIgnoreCase(userId, name)) {
            throw new BusinessRuleException("A technology with this name already exists");
        }

        TechnologyEntity entity = new TechnologyEntity();
        entity.setUserId(userId);
        entity.setName(name);
        entity.setCategory(request.category().trim());
        entity.setLevel(request.level() != null ? request.level() : TechnologyLevel.BEGINNER);
        return TechnologyResponse.from(technologyRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public LearningOverviewResponse getAllTechnologies() {
        UUID userId = currentUserService.getCurrentUserId();
        List<TechnologyResponse> items = technologyRepository.findByUserIdOrderByNameAsc(userId)
                .stream()
                .map(TechnologyResponse::from)
                .toList();
        return LearningOverviewResponse.from(items);
    }

    @Transactional(readOnly = true)
    public TechnologyResponse getTechnologyById(UUID id) {
        return TechnologyResponse.from(findOwnedTechnology(id));
    }

    @Transactional
    public TechnologyResponse updateTechnology(UUID id, UpdateTechnologyRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        TechnologyEntity entity = findOwnedTechnology(id);
        String name = request.name().trim();

        technologyRepository.findByUserIdAndNameIgnoreCase(userId, name)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BusinessRuleException("Another technology with this name already exists");
                });

        entity.setName(name);
        entity.setCategory(request.category().trim());
        entity.setLevel(request.level());
        return TechnologyResponse.from(technologyRepository.save(entity));
    }

    @Transactional
    public void deleteTechnology(UUID id) {
        TechnologyEntity entity = findOwnedTechnology(id);
        technologyRepository.delete(entity);
    }

    @Transactional
    public TopicResponse addTopic(UUID technologyId, CreateTopicRequest request) {
        TechnologyEntity technology = findOwnedTechnology(technologyId);
        TechnologyTopicEntity topic = new TechnologyTopicEntity();
        topic.setTechnology(technology);
        topic.setTitle(request.title().trim());
        topic.setStatus(TopicStatus.PENDING);
        return TopicResponse.from(topicRepository.save(topic));
    }

    @Transactional
    public TopicResponse updateTopic(UUID topicId, UpdateTopicRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        TechnologyTopicEntity topic = topicRepository.findByIdAndTechnologyUserId(topicId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found"));

        if (request.title() != null) {
            if (request.title().isBlank()) {
                throw new BusinessRuleException("Topic title cannot be blank");
            }
            topic.setTitle(request.title().trim());
        }
        if (request.status() != null) {
            topic.setStatus(request.status());
        }

        return TopicResponse.from(topicRepository.save(topic));
    }

    @Transactional
    public void deleteTopic(UUID topicId) {
        UUID userId = currentUserService.getCurrentUserId();
        TechnologyTopicEntity topic = topicRepository.findByIdAndTechnologyUserId(topicId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found"));
        topicRepository.delete(topic);
    }

    private TechnologyEntity findOwnedTechnology(UUID id) {
        UUID userId = currentUserService.getCurrentUserId();
        return technologyRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Technology not found"));
    }
}
