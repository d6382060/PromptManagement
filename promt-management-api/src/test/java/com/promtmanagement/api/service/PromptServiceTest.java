package com.promtmanagement.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;

import java.util.List;

import com.promtmanagement.api.dto.CreatePromptRequest;
import com.promtmanagement.api.entity.PromptEntity;
import com.promtmanagement.api.entity.PromptVersionEntity;
import com.promtmanagement.api.mapper.ModelVariantMapper;
import com.promtmanagement.api.mapper.PromptMapper;
import com.promtmanagement.api.mapper.PromptTagMapper;
import com.promtmanagement.api.mapper.PromptVersionMapper;
import com.promtmanagement.api.mapper.TagMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PromptServiceTest {

    @Mock
    private PromptMapper promptMapper;
    @Mock
    private PromptVersionMapper promptVersionMapper;
    @Mock
    private ModelVariantMapper modelVariantMapper;
    @Mock
    private PromptTagMapper promptTagMapper;
    @Mock
    private TagMapper tagMapper;

    private PromptService promptService;

    @BeforeEach
    void setUp() {
        promptService = new PromptService(
                promptMapper,
                promptVersionMapper,
                modelVariantMapper,
                promptTagMapper,
                tagMapper);
    }

    @Test
    void createPromptCreatesPromptAndInitialVersion() {
        String promptId = promptService.createPrompt(new CreatePromptRequest(
                "  Java 专家  ",
                "  Java prompt  ",
                List.of(),
                "  请作为 Java 专家回答  ",
                ""));

        ArgumentCaptor<PromptEntity> promptCaptor = ArgumentCaptor.forClass(PromptEntity.class);
        ArgumentCaptor<PromptVersionEntity> versionCaptor = ArgumentCaptor.forClass(PromptVersionEntity.class);

        verify(promptMapper).insert(promptCaptor.capture());
        verify(promptTagMapper).delete(any());
        verify(promptVersionMapper).insert(versionCaptor.capture());

        PromptEntity prompt = promptCaptor.getValue();
        assertThat(prompt.getId()).isEqualTo(promptId);
        assertThat(prompt.getTitle()).isEqualTo("Java 专家");
        assertThat(prompt.getDescription()).isEqualTo("Java prompt");
        assertThat(prompt.getIsArchived()).isZero();
        assertThat(prompt.getCreatedAt()).isNotNull();
        assertThat(prompt.getUpdatedAt()).isEqualTo(prompt.getCreatedAt());

        PromptVersionEntity version = versionCaptor.getValue();
        assertThat(version.getPromptId()).isEqualTo(promptId);
        assertThat(version.getVersionNumber()).isEqualTo(1);
        assertThat(version.getContentMd()).isEqualTo("请作为 Java 专家回答");
        assertThat(version.getChangeLog()).isEqualTo("初始版本");
    }
}
