package com.promtmanagement.api.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateVariantRequest(
        @NotBlank(message = "基础版本不能为空") String basedOnVersionId,
        @NotBlank(message = "模型不能为空") String modelName,
        @NotBlank(message = "模型变体内容不能为空") String contentMd) {
}
