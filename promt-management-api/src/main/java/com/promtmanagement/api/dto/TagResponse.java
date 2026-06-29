package com.promtmanagement.api.dto;

public record TagResponse(
        String id,
        String name,
        String color,
        Long createdAt) {
}
