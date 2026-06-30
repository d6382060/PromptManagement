package com.promtmanagement.api.mapper;

public class PromptCountRow {

    private String promptId;
    private Long count;

    public String getPromptId() {
        return promptId;
    }

    public void setPromptId(String promptId) {
        this.promptId = promptId;
    }

    public Long getCount() {
        return count;
    }

    public void setCount(Long count) {
        this.count = count;
    }
}
