package com.lifestack.codevault.service;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.codevault.dto.BreadcrumbItem;
import com.lifestack.codevault.dto.CodeBrowserResponse;
import com.lifestack.codevault.dto.CodeFileDetailResponse;
import com.lifestack.codevault.dto.CodeFileSummaryResponse;
import com.lifestack.codevault.dto.CreateCodeFileRequest;
import com.lifestack.codevault.dto.CreateFolderRequest;
import com.lifestack.codevault.dto.UpdateCodeFileRequest;
import com.lifestack.codevault.entity.CodeFileEntity;
import com.lifestack.codevault.entity.CodeNodeType;
import com.lifestack.codevault.repository.CodeFileRepository;
import com.lifestack.common.exception.BusinessRuleException;
import com.lifestack.common.exception.ResourceNotFoundException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CodeVaultService {

    public static final int MAX_FILE_BYTES = 512_000;

    private final CodeFileRepository codeFileRepository;
    private final CurrentUserService currentUserService;

    public CodeVaultService(CodeFileRepository codeFileRepository, CurrentUserService currentUserService) {
        this.codeFileRepository = codeFileRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public CodeBrowserResponse browse(UUID parentId, String search) {
        UUID userId = currentUserService.getCurrentUserId();
        List<CodeFileSummaryResponse> recentFiles = codeFileRepository
                .findTop8ByUserIdAndTypeOrderByUpdatedAtDesc(userId, CodeNodeType.FILE)
                .stream()
                .map(CodeFileSummaryResponse::from)
                .toList();

        if (search != null && !search.isBlank()) {
            List<CodeFileSummaryResponse> matches = codeFileRepository
                    .findByUserIdAndTypeAndNameContainingIgnoreCaseOrderByUpdatedAtDesc(
                            userId,
                            CodeNodeType.FILE,
                            search.trim()
                    )
                    .stream()
                    .map(CodeFileSummaryResponse::from)
                    .toList();
            return new CodeBrowserResponse(null, null, List.of(), matches, recentFiles);
        }

        String folderName = null;
        List<BreadcrumbItem> breadcrumbs = List.of();
        List<CodeFileEntity> entities;

        if (parentId != null) {
            CodeFileEntity folder = findOwnedFolder(userId, parentId);
            folderName = folder.getName();
            breadcrumbs = buildBreadcrumbs(userId, folder);
            entities = codeFileRepository.findChildren(userId, parentId);
        } else {
            entities = codeFileRepository.findRootItems(userId);
        }

        return new CodeBrowserResponse(
                parentId,
                folderName,
                breadcrumbs,
                entities.stream().map(CodeFileSummaryResponse::from).toList(),
                recentFiles
        );
    }

    @Transactional
    public CodeFileSummaryResponse createFolder(CreateFolderRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        if (request.parentId() != null) {
            findOwnedFolder(userId, request.parentId());
        }
        String name = sanitizeName(request.name());
        ensureUniqueSiblingName(userId, request.parentId(), name, null);

        CodeFileEntity folder = new CodeFileEntity();
        folder.setUserId(userId);
        folder.setParentId(request.parentId());
        folder.setName(name);
        folder.setType(CodeNodeType.FOLDER);
        folder.setLanguage(null);
        folder.setContent(null);
        folder.setGithubUrl(null);
        return CodeFileSummaryResponse.from(codeFileRepository.save(folder));
    }

    @Transactional
    public CodeFileDetailResponse createFile(CreateCodeFileRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        if (request.parentId() != null) {
            findOwnedFolder(userId, request.parentId());
        }
        String name = sanitizeName(request.name());
        ensureUniqueSiblingName(userId, request.parentId(), name, null);

        String content = request.content() != null ? request.content() : "";
        validateFileSize(content);
        String githubUrl = normalizeGithubUrl(request.githubUrl());

        CodeFileEntity file = new CodeFileEntity();
        file.setUserId(userId);
        file.setParentId(request.parentId());
        file.setName(name);
        file.setType(CodeNodeType.FILE);
        file.setLanguage(request.language().trim().toLowerCase());
        file.setContent(content);
        file.setGithubUrl(githubUrl);

        CodeFileEntity saved = codeFileRepository.save(file);
        return CodeFileDetailResponse.from(saved, buildBreadcrumbsForParent(userId, saved.getParentId()));
    }

    @Transactional(readOnly = true)
    public CodeFileDetailResponse getById(UUID id) {
        UUID userId = currentUserService.getCurrentUserId();
        CodeFileEntity entity = findOwnedNode(userId, id);
        List<BreadcrumbItem> breadcrumbs = entity.getType() == CodeNodeType.FOLDER
                ? buildBreadcrumbs(userId, entity)
                : buildBreadcrumbsForParent(userId, entity.getParentId());
        return CodeFileDetailResponse.from(entity, breadcrumbs);
    }

    @Transactional
    public CodeFileDetailResponse update(UUID id, UpdateCodeFileRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        CodeFileEntity entity = findOwnedNode(userId, id);

        UUID targetParentId = request.moveParent() ? request.parentId() : entity.getParentId();
        if (request.moveParent() && targetParentId != null) {
            if (targetParentId.equals(id)) {
                throw new BusinessRuleException("A folder cannot be moved into itself");
            }
            findOwnedFolder(userId, targetParentId);
            if (entity.getType() == CodeNodeType.FOLDER) {
                ensureNotDescendant(userId, id, targetParentId);
            }
        }

        String targetName = request.name() != null ? sanitizeName(request.name()) : entity.getName();
        ensureUniqueSiblingName(userId, targetParentId, targetName, id);

        entity.setParentId(targetParentId);
        entity.setName(targetName);

        if (entity.getType() == CodeNodeType.FILE) {
            if (request.language() != null) {
                if (request.language().isBlank()) {
                    throw new BusinessRuleException("Language cannot be blank");
                }
                entity.setLanguage(request.language().trim().toLowerCase());
            }
            if (request.content() != null) {
                validateFileSize(request.content());
                entity.setContent(request.content());
            }
            if (request.githubUrl() != null) {
                entity.setGithubUrl(normalizeGithubUrl(request.githubUrl()));
            }
        }

        CodeFileEntity saved = codeFileRepository.save(entity);
        List<BreadcrumbItem> breadcrumbs = saved.getType() == CodeNodeType.FOLDER
                ? buildBreadcrumbs(userId, saved)
                : buildBreadcrumbsForParent(userId, saved.getParentId());
        return CodeFileDetailResponse.from(saved, breadcrumbs);
    }

    @Transactional
    public void delete(UUID id) {
        UUID userId = currentUserService.getCurrentUserId();
        CodeFileEntity entity = findOwnedNode(userId, id);
        codeFileRepository.delete(entity);
    }

    private CodeFileEntity findOwnedNode(UUID userId, UUID id) {
        return codeFileRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Code item not found"));
    }

    private CodeFileEntity findOwnedFolder(UUID userId, UUID folderId) {
        CodeFileEntity folder = findOwnedNode(userId, folderId);
        if (folder.getType() != CodeNodeType.FOLDER) {
            throw new BusinessRuleException("Parent item must be a folder");
        }
        return folder;
    }

    private void ensureUniqueSiblingName(UUID userId, UUID parentId, String name, UUID selfId) {
        var existing = parentId == null
                ? codeFileRepository.findByUserIdAndParentIdIsNullAndNameIgnoreCase(userId, name)
                : codeFileRepository.findByUserIdAndParentIdAndNameIgnoreCase(userId, parentId, name);
        existing.filter(node -> !node.getId().equals(selfId))
                .ifPresent(node -> {
                    throw new BusinessRuleException("An item named '" + name + "' already exists in this folder");
                });
    }

    private void ensureNotDescendant(UUID userId, UUID folderId, UUID candidateParentId) {
        UUID cursor = candidateParentId;
        int depth = 0;
        while (cursor != null && depth < 50) {
            if (cursor.equals(folderId)) {
                throw new BusinessRuleException("Cannot move a folder into one of its subfolders");
            }
            cursor = codeFileRepository.findByIdAndUserId(cursor, userId)
                    .map(CodeFileEntity::getParentId)
                    .orElse(null);
            depth++;
        }
    }

    private List<BreadcrumbItem> buildBreadcrumbsForParent(UUID userId, UUID parentId) {
        if (parentId == null) {
            return List.of();
        }
        return codeFileRepository.findByIdAndUserId(parentId, userId)
                .map(folder -> buildBreadcrumbs(userId, folder))
                .orElse(List.of());
    }

    private List<BreadcrumbItem> buildBreadcrumbs(UUID userId, CodeFileEntity leafFolder) {
        List<BreadcrumbItem> chain = new ArrayList<>();
        CodeFileEntity cursor = leafFolder;
        int depth = 0;
        while (cursor != null && depth < 50) {
            chain.add(new BreadcrumbItem(cursor.getId(), cursor.getName()));
            UUID parentId = cursor.getParentId();
            cursor = parentId != null
                    ? codeFileRepository.findByIdAndUserId(parentId, userId).orElse(null)
                    : null;
            depth++;
        }
        Collections.reverse(chain);
        return chain;
    }

    private String sanitizeName(String rawName) {
        String trimmed = rawName.trim();
        if (trimmed.isEmpty() || trimmed.contains("/") || trimmed.contains("\\")) {
            throw new BusinessRuleException("Item name cannot be blank or contain slashes");
        }
        return trimmed;
    }

    private void validateFileSize(String content) {
        int size = content.getBytes(StandardCharsets.UTF_8).length;
        if (size > MAX_FILE_BYTES) {
            throw new BusinessRuleException("File size exceeds the 500 KB limit");
        }
    }

    private String normalizeGithubUrl(String url) {
        if (url == null || url.isBlank()) {
            return null;
        }
        String trimmed = url.trim();
        if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
            throw new BusinessRuleException("GitHub URL must start with http:// or https://");
        }
        return trimmed;
    }
}
