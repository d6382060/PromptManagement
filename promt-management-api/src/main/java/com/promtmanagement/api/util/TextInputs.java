package com.promtmanagement.api.util;

import com.promtmanagement.api.common.BusinessException;

public final class TextInputs {

    private TextInputs() {
    }

    public static String required(String value, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw BusinessException.badRequest(fieldName + "不能为空");
        }
        return value.trim();
    }

    public static String optional(String value) {
        return value == null ? "" : value.trim();
    }

    public static String optionalUpdate(String value, String fieldName) {
        if (value == null) {
            return null;
        }
        if (value.trim().isEmpty()) {
            throw BusinessException.badRequest(fieldName + "不能为空");
        }
        return value.trim();
    }
}
