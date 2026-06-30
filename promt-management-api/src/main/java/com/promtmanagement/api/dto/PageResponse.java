package com.promtmanagement.api.dto;

import java.util.List;

public record PageResponse<T>(
        List<T> records,
        Long page,
        Long size,
        Long total,
        Long pages,
        Boolean hasPrevious,
        Boolean hasNext) {

    public static <T> PageResponse<T> of(List<T> records, long page, long size, long total) {
        long pages = total == 0 ? 0 : (total + size - 1) / size;
        return new PageResponse<>(
                records,
                page,
                size,
                total,
                pages,
                page > 1 && pages > 0,
                pages > 0 && page < pages);
    }

    public static <T> PageResponse<T> empty(long page, long size) {
        return of(List.of(), page, size, 0);
    }
}
