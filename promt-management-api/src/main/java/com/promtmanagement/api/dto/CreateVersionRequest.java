package com.promtmanagement.api.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateVersionRequest(
        @NotBlank(message = "版本内容不能为空") String contentMd,
        String changeLog) {
}
