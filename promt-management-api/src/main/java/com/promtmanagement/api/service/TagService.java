package com.promtmanagement.api.service;

import java.util.List;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.promtmanagement.api.common.BusinessException;
import com.promtmanagement.api.dto.CreateTagRequest;
import com.promtmanagement.api.dto.ResponseMapper;
import com.promtmanagement.api.dto.TagResponse;
import com.promtmanagement.api.dto.TagWithCountResponse;
import com.promtmanagement.api.dto.UpdateTagRequest;
import com.promtmanagement.api.entity.PromptEntity;
import com.promtmanagement.api.entity.PromptTagEntity;
import com.promtmanagement.api.entity.TagEntity;
import com.promtmanagement.api.mapper.PromptMapper;
import com.promtmanagement.api.mapper.PromptTagMapper;
import com.promtmanagement.api.mapper.TagMapper;
import com.promtmanagement.api.util.Ids;
import com.promtmanagement.api.util.TextInputs;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TagService {

    private final TagMapper tagMapper;
    private final PromptTagMapper promptTagMapper;
    private final PromptMapper promptMapper;

    public TagService(TagMapper tagMapper, PromptTagMapper promptTagMapper, PromptMapper promptMapper) {
        this.tagMapper = tagMapper;
        this.promptTagMapper = promptTagMapper;
        this.promptMapper = promptMapper;
    }

    public List<TagResponse> listTags() {
        return tagMapper.selectList(new LambdaQueryWrapper<TagEntity>().orderByAsc(TagEntity::getCreatedAt))
                .stream()
                .map(ResponseMapper::toTagResponse)
                .toList();
    }

    public List<TagWithCountResponse> listTagsWithCount() {
        return tagMapper.selectList(new LambdaQueryWrapper<TagEntity>().orderByAsc(TagEntity::getCreatedAt))
                .stream()
                .map(tag -> ResponseMapper.toTagWithCountResponse(tag, countActivePrompts(tag.getId())))
                .toList();
    }

    @Transactional
    public String createTag(CreateTagRequest request) {
        TagEntity tag = new TagEntity();
        tag.setId(Ids.uuid());
        tag.setName(TextInputs.required(request.name(), "标签名称"));
        tag.setColor(TextInputs.required(request.color(), "标签颜色"));
        tag.setCreatedAt(System.currentTimeMillis());
        tagMapper.insert(tag);
        return tag.getId();
    }

    @Transactional
    public void updateTag(String id, UpdateTagRequest request) {
        TagEntity tag = requireTag(id);
        boolean changed = false;
        String name = TextInputs.optionalUpdate(request.name(), "标签名称");
        if (name != null) {
            tag.setName(name);
            changed = true;
        }
        String color = TextInputs.optionalUpdate(request.color(), "标签颜色");
        if (color != null) {
            tag.setColor(color);
            changed = true;
        }
        if (changed) {
            tagMapper.updateById(tag);
        }
    }

    @Transactional
    public void deleteTag(String id) {
        requireTag(id);
        promptTagMapper.delete(Wrappers.<PromptTagEntity>lambdaQuery()
                .eq(PromptTagEntity::getTagId, id));
        tagMapper.deleteById(id);
    }

    private TagEntity requireTag(String id) {
        TagEntity tag = tagMapper.selectById(id);
        if (tag == null) {
            throw BusinessException.notFound("标签不存在");
        }
        return tag;
    }

    private Long countActivePrompts(String tagId) {
        List<PromptTagEntity> rows = promptTagMapper.selectList(Wrappers.<PromptTagEntity>lambdaQuery()
                .eq(PromptTagEntity::getTagId, tagId));
        if (rows.isEmpty()) {
            return 0L;
        }
        List<String> promptIds = rows.stream().map(PromptTagEntity::getPromptId).distinct().toList();
        return promptMapper.selectCount(Wrappers.<PromptEntity>lambdaQuery()
                .in(PromptEntity::getId, promptIds)
                .eq(PromptEntity::getIsArchived, 0));
    }
}
