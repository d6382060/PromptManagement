package com.promtmanagement.api.dto;

public record TagWithCountResponse(
        String id,
        String name,
        String color,
        Long createdAt,
        Long promptCount) {
}
