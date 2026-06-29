package com.promtmanagement.api.controller;

import com.promtmanagement.api.common.ApiResponse;
import com.promtmanagement.api.dto.PromptVersionResponse;
import com.promtmanagement.api.service.VersionService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/versions")
public class VersionController {

    private final VersionService versionService;

    public VersionController(VersionService versionService) {
        this.versionService = versionService;
    }

    @GetMapping("/{id}")
    public ApiResponse<PromptVersionResponse> getVersion(@PathVariable String id) {
        return ApiResponse.ok(versionService.getVersion(id));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteVersion(@PathVariable String id) {
        versionService.deleteVersion(id);
        return ApiResponse.ok();
    }
}
