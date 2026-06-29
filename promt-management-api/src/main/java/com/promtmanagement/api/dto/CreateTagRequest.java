package com.promtmanagement.api.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateTagRequest(
        @NotBlank(message = "标签名称不能为空") String name,
        @NotBlank(message = "标签颜色不能为空") String color) {
}
