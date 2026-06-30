package com.promtmanagement.api.mapper;

import java.util.List;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.promtmanagement.api.entity.PromptTagEntity;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

public interface PromptTagMapper extends BaseMapper<PromptTagEntity> {

    @Select("""
            <script>
            SELECT
                pt.prompt_id AS promptId,
                t.id AS id,
                t.name AS name,
                t.color AS color,
                t.created_at AS createdAt
            FROM prompt_tags pt
            INNER JOIN tags t ON t.id = pt.tag_id
            WHERE pt.prompt_id IN
            <foreach collection="promptIds" item="promptId" open="(" separator="," close=")">
                #{promptId}
            </foreach>
            ORDER BY t.created_at ASC
            </script>
            """)
    List<PromptTagRow> selectTagsForPromptIds(@Param("promptIds") List<String> promptIds);
}
