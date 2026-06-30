package com.promtmanagement.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.promtmanagement.api.dto.CreatePromptRequest;
import com.promtmanagement.api.dto.PageResponse;
import com.promtmanagement.api.dto.PromptResponse;
import com.promtmanagement.api.entity.PromptEntity;
import com.promtmanagement.api.entity.PromptVersionEntity;
import com.promtmanagement.api.mapper.ModelVariantMapper;
import com.promtmanagement.api.mapper.PromptCountRow;
import com.promtmanagement.api.mapper.PromptMapper;
import com.promtmanagement.api.mapper.PromptTagMapper;
import com.promtmanagement.api.mapper.PromptTagRow;
import com.promtmanagement.api.mapper.PromptVersionMapper;
import com.promtmanagement.api.mapper.TagMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.ArgumentMatchers;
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
    void listPromptsReturnsPagedSummariesFromBatchQueries() {
        PromptEntity prompt = new PromptEntity();
        prompt.setId("prompt-1");
        prompt.setTitle("Java 专家");
        prompt.setDescription("Java prompt");
        prompt.setIsArchived(0);
        prompt.setCreatedAt(1000L);
        prompt.setUpdatedAt(2000L);

        Page<PromptEntity> pageResult = new Page<>(1, 20, 1);
        pageResult.setRecords(List.of(prompt));
        when(promptMapper.selectPage(
                ArgumentMatchers.<Page<PromptEntity>>any(),
                ArgumentMatchers.<Wrapper<PromptEntity>>any()))
                .thenReturn(pageResult);

        PromptTagRow tagRow = new PromptTagRow();
        tagRow.setPromptId("prompt-1");
        tagRow.setId("tag-1");
        tagRow.setName("Java");
        tagRow.setColor("#3B82F6");
        tagRow.setCreatedAt(900L);
        when(promptTagMapper.selectTagsForPromptIds(List.of("prompt-1"))).thenReturn(List.of(tagRow));

        PromptCountRow versionCount = new PromptCountRow();
        versionCount.setPromptId("prompt-1");
        versionCount.setCount(3L);
        when(promptVersionMapper.countByPromptIds(List.of("prompt-1"))).thenReturn(List.of(versionCount));

        PromptCountRow variantCount = new PromptCountRow();
        variantCount.setPromptId("prompt-1");
        variantCount.setCount(2L);
        when(modelVariantMapper.countByPromptIds(List.of("prompt-1"))).thenReturn(List.of(variantCount));

        PageResponse<PromptResponse> result = promptService.listPrompts(false, null, List.of(), 1L, 20L);

        assertThat(result.total()).isEqualTo(1);
        assertThat(result.records()).hasSize(1);
        PromptResponse response = result.records().get(0);
        assertThat(response.id()).isEqualTo("prompt-1");
        assertThat(response.tags()).extracting("name").containsExactly("Java");
        assertThat(response.versionCount()).isEqualTo(3);
        assertThat(response.variantCount()).isEqualTo(2);
        verify(promptTagMapper).selectTagsForPromptIds(List.of("prompt-1"));
        verify(promptVersionMapper).countByPromptIds(List.of("prompt-1"));
        verify(modelVariantMapper).countByPromptIds(List.of("prompt-1"));
    }

    @Test
    void listPromptsReturnsEmptyPageWhenTagFilterHasNoMatches() {
        when(promptTagMapper.selectList(any(Wrapper.class))).thenReturn(List.of());

        PageResponse<PromptResponse> result = promptService.listPrompts(false, null, List.of("tag-1"), 1L, 20L);

        assertThat(result.total()).isZero();
        assertThat(result.records()).isEmpty();
        verify(promptTagMapper).selectList(any(Wrapper.class));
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
