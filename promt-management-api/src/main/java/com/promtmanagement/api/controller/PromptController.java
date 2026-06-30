package com.promtmanagement.api.controller;

import java.util.List;

import com.promtmanagement.api.common.ApiResponse;
import com.promtmanagement.api.dto.CreatedIdResponse;
import com.promtmanagement.api.dto.CreatePromptRequest;
import com.promtmanagement.api.dto.CreateVariantRequest;
import com.promtmanagement.api.dto.CreateVersionRequest;
import com.promtmanagement.api.dto.ModelVariantResponse;
import com.promtmanagement.api.dto.PageResponse;
import com.promtmanagement.api.dto.PromptResponse;
import com.promtmanagement.api.dto.PromptVersionResponse;
import com.promtmanagement.api.dto.TagResponse;
import com.promtmanagement.api.dto.UpdatePromptRequest;
import com.promtmanagement.api.service.PromptService;
import com.promtmanagement.api.service.VariantService;
import com.promtmanagement.api.service.VersionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/prompts")
public class PromptController {

    private final PromptService promptService;
    private final VersionService versionService;
    private final VariantService variantService;

    public PromptController(
            PromptService promptService,
            VersionService versionService,
            VariantService variantService) {
        this.promptService = promptService;
        this.versionService = versionService;
        this.variantService = variantService;
    }

    @GetMapping
    public ApiResponse<PageResponse<PromptResponse>> listPrompts(
            @RequestParam(defaultValue = "false") boolean includeArchived,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) List<String> tagIds,
            @RequestParam(required = false) Long page,
            @RequestParam(required = false) Long size) {
        return ApiResponse.ok(promptService.listPrompts(includeArchived, keyword, tagIds, page, size));
    }

    @GetMapping("/{id}")
    public ApiResponse<PromptResponse> getPrompt(@PathVariable String id) {
        return ApiResponse.ok(promptService.getPrompt(id));
    }

    @PostMapping
    public ApiResponse<CreatedIdResponse> createPrompt(@Valid @RequestBody CreatePromptRequest request) {
        return ApiResponse.ok(new CreatedIdResponse(promptService.createPrompt(request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<Void> updatePrompt(
            @PathVariable String id,
            @RequestBody UpdatePromptRequest request) {
        promptService.updatePrompt(id, request);
        return ApiResponse.ok();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deletePrompt(@PathVariable String id) {
        promptService.deletePrompt(id);
        return ApiResponse.ok();
    }

    @GetMapping("/{id}/tags")
    public ApiResponse<List<TagResponse>> getPromptTags(@PathVariable String id) {
        return ApiResponse.ok(promptService.getTagsForPrompt(id));
    }

    @GetMapping("/{id}/versions")
    public ApiResponse<List<PromptVersionResponse>> listVersions(@PathVariable String id) {
        return ApiResponse.ok(versionService.listVersions(id));
    }

    @GetMapping("/{id}/versions/latest")
    public ApiResponse<PromptVersionResponse> getLatestVersion(@PathVariable String id) {
        return ApiResponse.ok(versionService.getLatestVersion(id));
    }

    @PostMapping("/{id}/versions")
    public ApiResponse<CreatedIdResponse> createVersion(
            @PathVariable String id,
            @Valid @RequestBody CreateVersionRequest request) {
        return ApiResponse.ok(new CreatedIdResponse(versionService.createVersion(id, request)));
    }

    @GetMapping("/{id}/variants")
    public ApiResponse<List<ModelVariantResponse>> listVariants(
            @PathVariable String id,
            @RequestParam(required = false) String basedOnVersionId) {
        return ApiResponse.ok(variantService.listVariants(id, basedOnVersionId));
    }

    @PostMapping("/{id}/variants")
    public ApiResponse<CreatedIdResponse> createVariant(
            @PathVariable String id,
            @Valid @RequestBody CreateVariantRequest request) {
        return ApiResponse.ok(new CreatedIdResponse(variantService.createVariant(id, request)));
    }
}
