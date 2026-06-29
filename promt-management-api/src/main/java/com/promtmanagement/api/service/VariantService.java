package com.promtmanagement.api.service;

import java.util.List;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.promtmanagement.api.common.BusinessException;
import com.promtmanagement.api.dto.CreateVariantRequest;
import com.promtmanagement.api.dto.ModelVariantResponse;
import com.promtmanagement.api.dto.ResponseMapper;
import com.promtmanagement.api.dto.UpdateVariantRequest;
import com.promtmanagement.api.entity.ModelVariantEntity;
import com.promtmanagement.api.entity.PromptEntity;
import com.promtmanagement.api.entity.PromptVersionEntity;
import com.promtmanagement.api.mapper.ModelVariantMapper;
import com.promtmanagement.api.mapper.PromptMapper;
import com.promtmanagement.api.mapper.PromptVersionMapper;
import com.promtmanagement.api.util.Ids;
import com.promtmanagement.api.util.TextInputs;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VariantService {

    private final PromptMapper promptMapper;
    private final PromptVersionMapper promptVersionMapper;
    private final ModelVariantMapper modelVariantMapper;

    public VariantService(
            PromptMapper promptMapper,
            PromptVersionMapper promptVersionMapper,
            ModelVariantMapper modelVariantMapper) {
        this.promptMapper = promptMapper;
        this.promptVersionMapper = promptVersionMapper;
        this.modelVariantMapper = modelVariantMapper;
    }

    public List<ModelVariantResponse> listVariants(String promptId, String basedOnVersionId) {
        requirePrompt(promptId);
        LambdaQueryWrapper<ModelVariantEntity> wrapper = Wrappers.<ModelVariantEntity>lambdaQuery()
                .eq(ModelVariantEntity::getPromptId, promptId);
        if (basedOnVersionId != null && !basedOnVersionId.trim().isEmpty()) {
            wrapper.eq(ModelVariantEntity::getBasedOnVersionId, basedOnVersionId.trim());
        }
        wrapper.orderByDesc(ModelVariantEntity::getUpdatedAt);
        return modelVariantMapper.selectList(wrapper).stream()
                .map(ResponseMapper::toVariantResponse)
                .toList();
    }

    public ModelVariantResponse getVariant(String variantId) {
        return ResponseMapper.toVariantResponse(requireVariant(variantId));
    }

    @Transactional
    public String createVariant(String promptId, CreateVariantRequest request) {
        requirePrompt(promptId);
        String basedOnVersionId = TextInputs.required(request.basedOnVersionId(), "基础版本");
        PromptVersionEntity version = requireVersion(basedOnVersionId);
        if (!promptId.equals(version.getPromptId())) {
            throw BusinessException.badRequest("基础版本不属于当前提示词");
        }

        long now = System.currentTimeMillis();
        ModelVariantEntity variant = new ModelVariantEntity();
        variant.setId(Ids.uuid());
        variant.setPromptId(promptId);
        variant.setBasedOnVersionId(basedOnVersionId);
        variant.setModelName(TextInputs.required(request.modelName(), "模型"));
        variant.setContentMd(TextInputs.required(request.contentMd(), "模型变体内容"));
        variant.setCreatedAt(now);
        variant.setUpdatedAt(now);
        modelVariantMapper.insert(variant);
        return variant.getId();
    }

    @Transactional
    public void updateVariant(String variantId, UpdateVariantRequest request) {
        ModelVariantEntity variant = requireVariant(variantId);
        variant.setContentMd(TextInputs.required(request.contentMd(), "模型变体内容"));
        variant.setUpdatedAt(System.currentTimeMillis());
        modelVariantMapper.updateById(variant);
    }

    @Transactional
    public void deleteVariant(String variantId) {
        requireVariant(variantId);
        modelVariantMapper.deleteById(variantId);
    }

    private PromptEntity requirePrompt(String promptId) {
        PromptEntity prompt = promptMapper.selectById(promptId);
        if (prompt == null) {
            throw BusinessException.notFound("提示词不存在");
        }
        return prompt;
    }

    private PromptVersionEntity requireVersion(String versionId) {
        PromptVersionEntity version = promptVersionMapper.selectById(versionId);
        if (version == null) {
            throw BusinessException.notFound("版本不存在");
        }
        return version;
    }

    private ModelVariantEntity requireVariant(String variantId) {
        ModelVariantEntity variant = modelVariantMapper.selectById(variantId);
        if (variant == null) {
            throw BusinessException.notFound("模型变体不存在");
        }
        return variant;
    }
}
