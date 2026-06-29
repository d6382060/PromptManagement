package com.promtmanagement.api.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateVariantRequest(
        @NotBlank(message = "模型变体内容不能为空") String contentMd) {
}
