package com.promtmanagement.api.dto;

public record PromptVersionResponse(
        String id,
        String promptId,
        Integer versionNumber,
        String contentMd,
        String changeLog,
        Long createdAt) {
}
