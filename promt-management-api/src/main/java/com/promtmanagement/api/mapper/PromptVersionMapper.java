package com.promtmanagement.api.mapper;

import java.util.List;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.promtmanagement.api.entity.PromptVersionEntity;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

public interface PromptVersionMapper extends BaseMapper<PromptVersionEntity> {

    @Select("""
            <script>
            SELECT prompt_id AS promptId, COUNT(*) AS count
            FROM prompt_versions
            WHERE prompt_id IN
            <foreach collection="promptIds" item="promptId" open="(" separator="," close=")">
                #{promptId}
            </foreach>
            GROUP BY prompt_id
            </script>
            """)
    List<PromptCountRow> countByPromptIds(@Param("promptIds") List<String> promptIds);
}
