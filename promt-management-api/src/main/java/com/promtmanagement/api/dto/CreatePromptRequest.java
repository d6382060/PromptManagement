package com.promtmanagement.api.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;

public record CreatePromptRequest(
        @NotBlank(message = "标题不能为空") String title,
        String description,
        List<String> tagIds,
        @NotBlank(message = "初始版本内容不能为空") String firstVersionContent,
        String firstVersionChangeLog) {
}
