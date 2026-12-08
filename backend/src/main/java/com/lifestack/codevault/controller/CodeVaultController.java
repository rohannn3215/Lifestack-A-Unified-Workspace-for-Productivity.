package com.lifestack.codevault.controller;

import com.lifestack.codevault.dto.CodeBrowserResponse;
import com.lifestack.codevault.dto.CodeFileDetailResponse;
import com.lifestack.codevault.dto.CodeFileSummaryResponse;
import com.lifestack.codevault.dto.CreateCodeFileRequest;
import com.lifestack.codevault.dto.CreateFolderRequest;
import com.lifestack.codevault.dto.UpdateCodeFileRequest;
import com.lifestack.codevault.service.CodeVaultService;
import com.lifestack.common.ApiResponse;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/code")
public class CodeVaultController {

    private final CodeVaultService codeVaultService;

    public CodeVaultController(CodeVaultService codeVaultService) {
        this.codeVaultService = codeVaultService;
    }

    @GetMapping("/files")
    public ApiResponse<CodeBrowserResponse> browse(
            @RequestParam(required = false) UUID parentId,
            @RequestParam(required = false) String search
    ) {
        return ApiResponse.ok(codeVaultService.browse(parentId, search));
    }

    @PostMapping("/folders")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CodeFileSummaryResponse> createFolder(@Valid @RequestBody CreateFolderRequest request) {
        return ApiResponse.ok(codeVaultService.createFolder(request), "Folder created");
    }

    @PostMapping("/files")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CodeFileDetailResponse> createFile(@Valid @RequestBody CreateCodeFileRequest request) {
        return ApiResponse.ok(codeVaultService.createFile(request), "Code file saved");
    }

    @GetMapping("/files/{id}")
    public ApiResponse<CodeFileDetailResponse> getById(@PathVariable UUID id) {
        return ApiResponse.ok(codeVaultService.getById(id));
    }

    @PutMapping("/files/{id}")
    public ApiResponse<CodeFileDetailResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateCodeFileRequest request
    ) {
        return ApiResponse.ok(codeVaultService.update(id, request), "Item updated");
    }

    @DeleteMapping("/files/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        codeVaultService.delete(id);
        return ApiResponse.ok(null, "Item deleted");
    }
}
