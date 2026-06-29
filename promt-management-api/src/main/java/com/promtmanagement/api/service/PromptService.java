package com.promtmanagement.api.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.promtmanagement.api.common.BusinessException;
import com.promtmanagement.api.dto.CreatePromptRequest;
import com.promtmanagement.api.dto.PromptResponse;
import com.promtmanagement.api.dto.ResponseMapper;
import com.promtmanagement.api.dto.TagResponse;
import com.promtmanagement.api.dto.UpdatePromptRequest;
import com.promtmanagement.api.entity.ModelVariantEntity;
import com.promtmanagement.api.entity.PromptEntity;
import com.promtmanagement.api.entity.PromptTagEntity;
import com.promtmanagement.api.entity.PromptVersionEntity;
import com.promtmanagement.api.entity.TagEntity;
import com.promtmanagement.api.mapper.ModelVariantMapper;
import com.promtmanagement.api.mapper.PromptMapper;
import com.promtmanagement.api.mapper.PromptTagMapper;
import com.promtmanagement.api.mapper.PromptVersionMapper;
import com.promtmanagement.api.mapper.TagMapper;
import com.promtmanagement.api.util.Ids;
import com.promtmanagement.api.util.TextInputs;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PromptService {

    private final PromptMapper promptMapper;
    private final PromptVersionMapper promptVersionMapper;
    private final ModelVariantMapper modelVariantMapper;
    private final PromptTagMapper promptTagMapper;
    private final TagMapper tagMapper;

    public PromptService(
            PromptMapper promptMapper,
            PromptVersionMapper promptVersionMapper,
            ModelVariantMapper modelVariantMapper,
            PromptTagMapper promptTagMapper,
            TagMapper tagMapper) {
        this.promptMapper = promptMapper;
        this.promptVersionMapper = promptVersionMapper;
        this.modelVariantMapper = modelVariantMapper;
        this.promptTagMapper = promptTagMapper;
        this.tagMapper = tagMapper;
    }

    public List<PromptResponse> listPrompts(boolean includeArchived, String keyword, List<String> tagIds) {
        LambdaQueryWrapper<PromptEntity> wrapper = new LambdaQueryWrapper<>();
        if (!includeArchived) {
            wrapper.eq(PromptEntity::getIsArchived, 0);
        }
        if (keyword != null && !keyword.trim().isEmpty()) {
            String normalizedKeyword = keyword.trim();
            wrapper.and(query -> query
                    .like(PromptEntity::getTitle, normalizedKeyword)
                    .or()
                    .like(PromptEntity::getDescription, normalizedKeyword));
        }
        wrapper.orderByDesc(PromptEntity::getUpdatedAt);

        List<PromptEntity> prompts = promptMapper.selectList(wrapper);
        List<String> normalizedTagIds = normalizeIds(tagIds);
        if (!normalizedTagIds.isEmpty()) {
            prompts = filterPromptsByAllTags(prompts, normalizedTagIds);
        }

        return prompts.stream().map(this::toPromptResponse).toList();
    }

    public PromptResponse getPrompt(String id) {
        return toPromptResponse(requirePrompt(id));
    }

    @Transactional
    public String createPrompt(CreatePromptRequest request) {
        String promptId = Ids.uuid();
        long now = System.currentTimeMillis();
        List<String> tagIds = normalizeIds(request.tagIds());
        validateTags(tagIds);

        PromptEntity prompt = new PromptEntity();
        prompt.setId(promptId);
        prompt.setTitle(TextInputs.required(request.title(), "标题"));
        prompt.setDescription(TextInputs.optional(request.description()));
        prompt.setIsArchived(0);
        prompt.setCreatedAt(now);
        prompt.setUpdatedAt(now);
        promptMapper.insert(prompt);

        replacePromptTags(promptId, tagIds);

        PromptVersionEntity version = new PromptVersionEntity();
        version.setId(Ids.uuid());
        version.setPromptId(promptId);
        version.setVersionNumber(1);
        version.setContentMd(TextInputs.required(request.firstVersionContent(), "初始版本内容"));
        version.setChangeLog(TextInputs.optional(request.firstVersionChangeLog()).isEmpty()
                ? "初始版本"
                : TextInputs.optional(request.firstVersionChangeLog()));
        version.setCreatedAt(now);
        promptVersionMapper.insert(version);

        return promptId;
    }

    @Transactional
    public void updatePrompt(String id, UpdatePromptRequest request) {
        PromptEntity prompt = requirePrompt(id);
        boolean changed = false;

        String title = TextInputs.optionalUpdate(request.title(), "标题");
        if (title != null) {
            prompt.setTitle(title);
            changed = true;
        }
        if (request.description() != null) {
            prompt.setDescription(TextInputs.optional(request.description()));
            changed = true;
        }
        if (request.isArchived() != null) {
            if (request.isArchived() != 0 && request.isArchived() != 1) {
                throw BusinessException.badRequest("归档状态只能是 0 或 1");
            }
            prompt.setIsArchived(request.isArchived());
            changed = true;
        }
        if (request.tagIds() != null) {
            List<String> tagIds = normalizeIds(request.tagIds());
            validateTags(tagIds);
            replacePromptTags(id, tagIds);
            changed = true;
        }
        if (changed) {
            prompt.setUpdatedAt(System.currentTimeMillis());
            promptMapper.updateById(prompt);
        }
    }

    @Transactional
    public void deletePrompt(String id) {
        requirePrompt(id);
        modelVariantMapper.delete(Wrappers.<ModelVariantEntity>lambdaQuery()
                .eq(ModelVariantEntity::getPromptId, id));
        promptVersionMapper.delete(Wrappers.<PromptVersionEntity>lambdaQuery()
                .eq(PromptVersionEntity::getPromptId, id));
        promptTagMapper.delete(Wrappers.<PromptTagEntity>lambdaQuery()
                .eq(PromptTagEntity::getPromptId, id));
        promptMapper.deleteById(id);
    }

    public List<TagResponse> getTagsForPrompt(String promptId) {
        requirePrompt(promptId);
        return tagsForPrompt(promptId);
    }

    private PromptEntity requirePrompt(String id) {
        PromptEntity prompt = promptMapper.selectById(id);
        if (prompt == null) {
            throw BusinessException.notFound("提示词不存在");
        }
        return prompt;
    }

    private PromptResponse toPromptResponse(PromptEntity prompt) {
        Long versionCount = promptVersionMapper.selectCount(Wrappers.<PromptVersionEntity>lambdaQuery()
                .eq(PromptVersionEntity::getPromptId, prompt.getId()));
        Long variantCount = modelVariantMapper.selectCount(Wrappers.<ModelVariantEntity>lambdaQuery()
                .eq(ModelVariantEntity::getPromptId, prompt.getId()));
        return ResponseMapper.toPromptResponse(prompt, tagsForPrompt(prompt.getId()), versionCount, variantCount);
    }

    private List<TagResponse> tagsForPrompt(String promptId) {
        List<PromptTagEntity> rows = promptTagMapper.selectList(Wrappers.<PromptTagEntity>lambdaQuery()
                .eq(PromptTagEntity::getPromptId, promptId));
        if (rows.isEmpty()) {
            return List.of();
        }
        List<String> tagIds = rows.stream().map(PromptTagEntity::getTagId).toList();
        return tagMapper.selectBatchIds(tagIds).stream()
                .map(ResponseMapper::toTagResponse)
                .toList();
    }

    private void replacePromptTags(String promptId, List<String> tagIds) {
        promptTagMapper.delete(Wrappers.<PromptTagEntity>lambdaQuery()
                .eq(PromptTagEntity::getPromptId, promptId));
        for (String tagId : tagIds) {
            PromptTagEntity row = new PromptTagEntity();
            row.setId(Ids.uuid());
            row.setPromptId(promptId);
            row.setTagId(tagId);
            promptTagMapper.insert(row);
        }
    }

    private void validateTags(List<String> tagIds) {
        if (tagIds.isEmpty()) {
            return;
        }
        List<TagEntity> tags = tagMapper.selectBatchIds(tagIds);
        if (tags.size() != new HashSet<>(tagIds).size()) {
            throw BusinessException.badRequest("存在无效标签");
        }
    }

    private List<PromptEntity> filterPromptsByAllTags(List<PromptEntity> prompts, List<String> tagIds) {
        if (prompts.isEmpty()) {
            return List.of();
        }
        List<String> promptIds = prompts.stream().map(PromptEntity::getId).toList();
        List<PromptTagEntity> rows = promptTagMapper.selectList(Wrappers.<PromptTagEntity>lambdaQuery()
                .in(PromptTagEntity::getPromptId, promptIds)
                .in(PromptTagEntity::getTagId, tagIds));
        Map<String, Set<String>> tagIdsByPromptId = rows.stream()
                .collect(Collectors.groupingBy(
                        PromptTagEntity::getPromptId,
                        Collectors.mapping(PromptTagEntity::getTagId, Collectors.toSet())));
        return prompts.stream()
                .filter(prompt -> {
                    Set<String> promptTagIds = tagIdsByPromptId.get(prompt.getId());
                    return promptTagIds != null && promptTagIds.containsAll(tagIds);
                })
                .toList();
    }

    private List<String> normalizeIds(List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        List<String> result = new ArrayList<>();
        for (String id : ids) {
            if (id != null && !id.trim().isEmpty()) {
                result.add(id.trim());
            }
        }
        return result.stream().distinct().toList();
    }
}
