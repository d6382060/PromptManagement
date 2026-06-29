package com.promtmanagement.api.dto;

import java.util.List;

import com.promtmanagement.api.entity.ModelVariantEntity;
import com.promtmanagement.api.entity.PromptEntity;
import com.promtmanagement.api.entity.PromptVersionEntity;
import com.promtmanagement.api.entity.TagEntity;

public final class ResponseMapper {

    private ResponseMapper() {
    }

    public static TagResponse toTagResponse(TagEntity entity) {
        return new TagResponse(entity.getId(), entity.getName(), entity.getColor(), entity.getCreatedAt());
    }

    public static TagWithCountResponse toTagWithCountResponse(TagEntity entity, Long promptCount) {
        return new TagWithCountResponse(
                entity.getId(),
                entity.getName(),
                entity.getColor(),
                entity.getCreatedAt(),
                promptCount);
    }

    public static PromptVersionResponse toVersionResponse(PromptVersionEntity entity) {
        return new PromptVersionResponse(
                entity.getId(),
                entity.getPromptId(),
                entity.getVersionNumber(),
                entity.getContentMd(),
                entity.getChangeLog(),
                entity.getCreatedAt());
    }

    public static ModelVariantResponse toVariantResponse(ModelVariantEntity entity) {
        return new ModelVariantResponse(
                entity.getId(),
                entity.getPromptId(),
                entity.getBasedOnVersionId(),
                entity.getModelName(),
                entity.getContentMd(),
                entity.getCreatedAt(),
                entity.getUpdatedAt());
    }

    public static PromptResponse toPromptResponse(
            PromptEntity entity,
            List<TagResponse> tags,
            Long versionCount,
            Long variantCount) {
        return new PromptResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getDescription(),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                entity.getIsArchived(),
                tags,
                versionCount,
                variantCount);
    }
}
