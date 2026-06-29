package com.promtmanagement.api.dto;

import java.util.List;

public record PromptResponse(
        String id,
        String title,
        String description,
        Long createdAt,
        Long updatedAt,
        Integer isArchived,
        List<TagResponse> tags,
        Long versionCount,
        Long variantCount) {
}
