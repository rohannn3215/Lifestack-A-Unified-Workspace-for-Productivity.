package com.lifestack.codevault.dto;

import java.util.List;
import java.util.UUID;

public record CodeBrowserResponse(
        UUID currentFolderId,
        String currentFolderName,
        List<BreadcrumbItem> breadcrumbs,
        List<CodeFileSummaryResponse> items,
        List<CodeFileSummaryResponse> recentFiles
) {
}
