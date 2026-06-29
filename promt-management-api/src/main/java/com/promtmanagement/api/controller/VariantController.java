package com.promtmanagement.api.controller;

import com.promtmanagement.api.common.ApiResponse;
import com.promtmanagement.api.dto.ModelVariantResponse;
import com.promtmanagement.api.dto.UpdateVariantRequest;
import com.promtmanagement.api.service.VariantService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/variants")
public class VariantController {

    private final VariantService variantService;

    public VariantController(VariantService variantService) {
        this.variantService = variantService;
    }

    @GetMapping("/{id}")
    public ApiResponse<ModelVariantResponse> getVariant(@PathVariable String id) {
        return ApiResponse.ok(variantService.getVariant(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<Void> updateVariant(
            @PathVariable String id,
            @Valid @RequestBody UpdateVariantRequest request) {
        variantService.updateVariant(id, request);
        return ApiResponse.ok();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteVariant(@PathVariable String id) {
        variantService.deleteVariant(id);
        return ApiResponse.ok();
    }
}
