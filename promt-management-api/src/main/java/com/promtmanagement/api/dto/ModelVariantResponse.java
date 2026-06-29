package com.promtmanagement.api.dto;

public record ModelVariantResponse(
        String id,
        String promptId,
        String basedOnVersionId,
        String modelName,
        String contentMd,
        Long createdAt,
        Long updatedAt) {
}
