package com.promtmanagement.api.controller;

import java.util.List;

import com.promtmanagement.api.common.ApiResponse;
import com.promtmanagement.api.dto.CreatedIdResponse;
import com.promtmanagement.api.dto.CreateTagRequest;
import com.promtmanagement.api.dto.TagResponse;
import com.promtmanagement.api.dto.TagWithCountResponse;
import com.promtmanagement.api.dto.UpdateTagRequest;
import com.promtmanagement.api.service.TagService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tags")
public class TagController {

    private final TagService tagService;

    public TagController(TagService tagService) {
        this.tagService = tagService;
    }

    @GetMapping
    public ApiResponse<List<TagResponse>> listTags() {
        return ApiResponse.ok(tagService.listTags());
    }

    @GetMapping("/with-count")
    public ApiResponse<List<TagWithCountResponse>> listTagsWithCount() {
        return ApiResponse.ok(tagService.listTagsWithCount());
    }

    @PostMapping
    public ApiResponse<CreatedIdResponse> createTag(@Valid @RequestBody CreateTagRequest request) {
        return ApiResponse.ok(new CreatedIdResponse(tagService.createTag(request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<Void> updateTag(
            @PathVariable String id,
            @RequestBody UpdateTagRequest request) {
        tagService.updateTag(id, request);
        return ApiResponse.ok();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteTag(@PathVariable String id) {
        tagService.deleteTag(id);
        return ApiResponse.ok();
    }
}
