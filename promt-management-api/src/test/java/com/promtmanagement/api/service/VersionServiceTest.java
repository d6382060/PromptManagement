package com.promtmanagement.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.promtmanagement.api.dto.CreateVersionRequest;
import com.promtmanagement.api.entity.PromptEntity;
import com.promtmanagement.api.entity.PromptVersionEntity;
import com.promtmanagement.api.mapper.ModelVariantMapper;
import com.promtmanagement.api.mapper.PromptMapper;
import com.promtmanagement.api.mapper.PromptVersionMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VersionServiceTest {

    @Mock
    private PromptMapper promptMapper;
    @Mock
    private PromptVersionMapper promptVersionMapper;
    @Mock
    private ModelVariantMapper modelVariantMapper;

    private VersionService versionService;

    @BeforeEach
    void setUp() {
        versionService = new VersionService(promptMapper, promptVersionMapper, modelVariantMapper);
    }

    @Test
    void createVersionUsesNextVersionNumber() {
        PromptEntity prompt = new PromptEntity();
        prompt.setId("prompt-1");
        when(promptMapper.selectOne(any())).thenReturn(prompt);

        PromptVersionEntity latest = new PromptVersionEntity();
        latest.setVersionNumber(3);
        when(promptVersionMapper.selectOne(any())).thenReturn(latest);

        String versionId = versionService.createVersion(
                "prompt-1",
                new CreateVersionRequest("  新版本内容  ", ""));

        ArgumentCaptor<PromptVersionEntity> versionCaptor = ArgumentCaptor.forClass(PromptVersionEntity.class);
        verify(promptVersionMapper).insert(versionCaptor.capture());

        PromptVersionEntity version = versionCaptor.getValue();
        assertThat(version.getId()).isEqualTo(versionId);
        assertThat(version.getPromptId()).isEqualTo("prompt-1");
        assertThat(version.getVersionNumber()).isEqualTo(4);
        assertThat(version.getContentMd()).isEqualTo("新版本内容");
        assertThat(version.getChangeLog()).isEqualTo("无变更说明");
    }
}
