package com.promtmanagement.api.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import com.promtmanagement.api.common.BusinessException;
import com.promtmanagement.api.dto.CreateVariantRequest;
import com.promtmanagement.api.entity.PromptEntity;
import com.promtmanagement.api.entity.PromptVersionEntity;
import com.promtmanagement.api.mapper.ModelVariantMapper;
import com.promtmanagement.api.mapper.PromptMapper;
import com.promtmanagement.api.mapper.PromptVersionMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VariantServiceTest {

    @Mock
    private PromptMapper promptMapper;
    @Mock
    private PromptVersionMapper promptVersionMapper;
    @Mock
    private ModelVariantMapper modelVariantMapper;

    private VariantService variantService;

    @BeforeEach
    void setUp() {
        variantService = new VariantService(promptMapper, promptVersionMapper, modelVariantMapper);
    }

    @Test
    void createVariantRejectsVersionFromAnotherPrompt() {
        PromptEntity prompt = new PromptEntity();
        prompt.setId("prompt-1");
        when(promptMapper.selectById("prompt-1")).thenReturn(prompt);

        PromptVersionEntity version = new PromptVersionEntity();
        version.setId("version-1");
        version.setPromptId("prompt-2");
        when(promptVersionMapper.selectById("version-1")).thenReturn(version);

        assertThatThrownBy(() -> variantService.createVariant(
                "prompt-1",
                new CreateVariantRequest("version-1", "gpt-4o", "content")))
                .isInstanceOf(BusinessException.class)
                .hasMessage("基础版本不属于当前提示词");
    }
}
