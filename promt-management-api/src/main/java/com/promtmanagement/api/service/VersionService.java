package com.promtmanagement.api.service;

import java.util.List;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.promtmanagement.api.common.BusinessException;
import com.promtmanagement.api.dto.CreateVersionRequest;
import com.promtmanagement.api.dto.PromptVersionResponse;
import com.promtmanagement.api.dto.ResponseMapper;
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
public class VersionService {

    private final PromptMapper promptMapper;
    private final PromptVersionMapper promptVersionMapper;
    private final ModelVariantMapper modelVariantMapper;

    public VersionService(
            PromptMapper promptMapper,
            PromptVersionMapper promptVersionMapper,
            ModelVariantMapper modelVariantMapper) {
        this.promptMapper = promptMapper;
        this.promptVersionMapper = promptVersionMapper;
        this.modelVariantMapper = modelVariantMapper;
    }

    public List<PromptVersionResponse> listVersions(String promptId) {
        requirePrompt(promptId);
        return promptVersionMapper.selectList(Wrappers.<PromptVersionEntity>lambdaQuery()
                        .eq(PromptVersionEntity::getPromptId, promptId)
                        .orderByDesc(PromptVersionEntity::getVersionNumber))
                .stream()
                .map(ResponseMapper::toVersionResponse)
                .toList();
    }

    public PromptVersionResponse getVersion(String versionId) {
        return ResponseMapper.toVersionResponse(requireVersion(versionId));
    }

    public PromptVersionResponse getLatestVersion(String promptId) {
        requirePrompt(promptId);
        PromptVersionEntity latest = promptVersionMapper.selectOne(Wrappers.<PromptVersionEntity>lambdaQuery()
                .eq(PromptVersionEntity::getPromptId, promptId)
                .orderByDesc(PromptVersionEntity::getVersionNumber)
                .last("LIMIT 1"));
        if (latest == null) {
            throw BusinessException.notFound("暂无版本");
        }
        return ResponseMapper.toVersionResponse(latest);
    }

    @Transactional
    public String createVersion(String promptId, CreateVersionRequest request) {
        lockPromptForVersionCreation(promptId);
        PromptVersionEntity latest = promptVersionMapper.selectOne(Wrappers.<PromptVersionEntity>lambdaQuery()
                .eq(PromptVersionEntity::getPromptId, promptId)
                .orderByDesc(PromptVersionEntity::getVersionNumber)
                .last("LIMIT 1"));
        int nextVersionNumber = latest == null ? 1 : latest.getVersionNumber() + 1;

        PromptVersionEntity version = new PromptVersionEntity();
        version.setId(Ids.uuid());
        version.setPromptId(promptId);
        version.setVersionNumber(nextVersionNumber);
        version.setContentMd(TextInputs.required(request.contentMd(), "版本内容"));
        version.setChangeLog(TextInputs.optional(request.changeLog()).isEmpty()
                ? "无变更说明"
                : TextInputs.optional(request.changeLog()));
        version.setCreatedAt(System.currentTimeMillis());
        promptVersionMapper.insert(version);
        return version.getId();
    }

    @Transactional
    public void deleteVersion(String versionId) {
        requireVersion(versionId);
        modelVariantMapper.delete(Wrappers.<ModelVariantEntity>lambdaQuery()
                .eq(ModelVariantEntity::getBasedOnVersionId, versionId));
        promptVersionMapper.deleteById(versionId);
    }

    private PromptEntity requirePrompt(String promptId) {
        PromptEntity prompt = promptMapper.selectById(promptId);
        if (prompt == null) {
            throw BusinessException.notFound("提示词不存在");
        }
        return prompt;
    }

    private PromptEntity lockPromptForVersionCreation(String promptId) {
        PromptEntity prompt = promptMapper.selectOne(Wrappers.<PromptEntity>lambdaQuery()
                .eq(PromptEntity::getId, promptId)
                .last("FOR UPDATE"));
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
}
