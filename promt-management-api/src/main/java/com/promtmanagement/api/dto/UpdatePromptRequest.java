package com.promtmanagement.api.dto;

import java.util.List;

public record UpdatePromptRequest(
        String title,
        String description,
        List<String> tagIds,
        Integer isArchived) {
}
