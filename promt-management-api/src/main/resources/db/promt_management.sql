/*
 Navicat Premium Dump SQL

 Source Server         : localhost
 Source Server Type    : MySQL
 Source Server Version : 80041 (8.0.41)
 Source Host           : localhost:3306
 Source Schema         : promt_management

 Target Server Type    : MySQL
 Target Server Version : 80041 (8.0.41)
 File Encoding         : 65001

 Date: 29/06/2026 17:30:40
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for model_variants
-- ----------------------------
DROP TABLE IF EXISTS `model_variants`;
CREATE TABLE `model_variants`  (
  `id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'UUID string',
  `prompt_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Prompt id',
  `based_on_version_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Base prompt version id',
  `model_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Model registry id from frontend',
  `content_md` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Model-specific Markdown content',
  `created_at` bigint NOT NULL COMMENT 'Epoch milliseconds',
  `updated_at` bigint NOT NULL COMMENT 'Epoch milliseconds',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_model_variants_version_model`(`based_on_version_id` ASC, `model_name` ASC) USING BTREE,
  INDEX `idx_model_variants_prompt_updated`(`prompt_id` ASC, `updated_at` ASC) USING BTREE,
  INDEX `idx_model_variants_version`(`based_on_version_id` ASC) USING BTREE,
  CONSTRAINT `fk_model_variants_prompt` FOREIGN KEY (`prompt_id`) REFERENCES `prompts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_model_variants_version` FOREIGN KEY (`based_on_version_id`) REFERENCES `prompt_versions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'Model-specific optimized variants based on prompt versions' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of model_variants
-- ----------------------------

-- ----------------------------
-- Table structure for prompt_tags
-- ----------------------------
DROP TABLE IF EXISTS `prompt_tags`;
CREATE TABLE `prompt_tags`  (
  `id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'UUID string',
  `prompt_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Prompt id',
  `tag_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Tag id',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_prompt_tags_prompt_tag`(`prompt_id` ASC, `tag_id` ASC) USING BTREE,
  INDEX `idx_prompt_tags_prompt`(`prompt_id` ASC) USING BTREE,
  INDEX `idx_prompt_tags_tag`(`tag_id` ASC) USING BTREE,
  CONSTRAINT `fk_prompt_tags_prompt` FOREIGN KEY (`prompt_id`) REFERENCES `prompts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_prompt_tags_tag` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'Many-to-many relation between prompts and tags' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of prompt_tags
-- ----------------------------
INSERT INTO `prompt_tags` VALUES ('4191a0b0-07df-4660-acf8-691af8f47b0d', '3266c253-41fa-426d-a820-be7a6e90f229', 'ae4ab0f8-3f97-402e-a291-4ee4e8d37b4f');
INSERT INTO `prompt_tags` VALUES ('8aa885a2-c291-4fda-91ad-8f9ddb913474', '39b289ea-62a5-44a0-84e7-3fc8ddcc9cfe', '78551cd8-1bb8-4476-aab4-1df4a37b8a75');
INSERT INTO `prompt_tags` VALUES ('23433f4c-03cf-4bd3-9be8-ba58eae18980', '39b289ea-62a5-44a0-84e7-3fc8ddcc9cfe', 'a2de416d-ce55-4511-b941-6ec60ffa4776');
INSERT INTO `prompt_tags` VALUES ('8f88e255-6f6d-4835-a89a-b064c956de24', 'd06bf370-3bad-4163-b9b8-8adac0927386', '04baac40-d4e0-4824-8c13-702b17f596c9');

-- ----------------------------
-- Table structure for prompt_versions
-- ----------------------------
DROP TABLE IF EXISTS `prompt_versions`;
CREATE TABLE `prompt_versions`  (
  `id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'UUID string',
  `prompt_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Prompt id',
  `version_number` int NOT NULL COMMENT 'Version number, starts at 1 per prompt',
  `content_md` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Markdown content',
  `change_log` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT 'Version change log',
  `created_at` bigint NOT NULL COMMENT 'Epoch milliseconds',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_prompt_versions_prompt_number`(`prompt_id` ASC, `version_number` ASC) USING BTREE,
  INDEX `idx_prompt_versions_prompt_created`(`prompt_id` ASC, `created_at` ASC) USING BTREE,
  CONSTRAINT `fk_prompt_versions_prompt` FOREIGN KEY (`prompt_id`) REFERENCES `prompts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'General prompt versions' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of prompt_versions
-- ----------------------------
INSERT INTO `prompt_versions` VALUES ('382a80ef-b5cc-4599-af41-7b1027a675af', '3266c253-41fa-426d-a820-be7a6e90f229', 1, '任务：请根据多个前端项目的 Git 提交记录，生成一份本周 Git 提交周报。\n\n项目范围以及项目路径：\n| 项目名称 | 项目说明 | 项目路径 |\n|----------|----------|----------|\n| workbench-app | 工作台 App | `D:\\ykyt-Project\\workbench-app` |\n| institution-admin | 机构端 | `D:\\ykyt-Project\\institution-admin` |\n| vue-pure-admin | 工作台 PC 端 | `D:\\package\\admin\\vue-pure-admin` |\n| shop-admin | 门店后台 | `D:\\ykyt-Project\\admin\\shop-admin\\shop-admin` |\n| ykyt-ui-admin | 总后台 | `D:\\ykyt-Project\\ykyt-ui-admin` |\n\n时间范围：\n统计本周周一到周五的 Git 提交记录。\n如果需要执行 Git 命令，请使用当前自然周的周一 00:00 到周五 23:59 作为时间范围。\n如果我提供了具体日期，则以我提供的日期为准。\n\n数据来源：\n请基于每个项目的 Git commit 信息进行分析，包括 commit 标题、commit message、变更文件路径等。\n你可以访问本地 Git 仓库，请分别进入以下项目目录和对应分支执行 Git 统计：\n- workbench-app：develop\n- institution-admin：develop\n- vue-pure-admin：dev\n- shop-admin：dev\n- ykyt-ui-admin：dev\n\n建议使用类似命令：\ngit log --since=\"本周一 00:00\" --until=\"本周五 23:59\" --pretty=format:\"%h | %an | %ad | %s\" --date=short\n\n如需进一步分析某条提交内容，可以使用：\ngit show --stat <commit_hash>\ngit show --name-only <commit_hash>\n\n统计要求：\n1. 每条周报内容至少包含项目名和提交内容摘要。\n2. 请过滤掉不适合作为周报的低价值提交，例如：\n   - merge commit\n   - 单纯格式化\n   - 修改注释\n   - 删除无用代码\n   - 依赖锁文件变更\n   - 无明确业务意义的小调整\n3. 当多个提交属于同一功能、同一页面或同一问题时，请合并为一条周报内容，不要逐条机械罗列 commit。\n4. 当总提交数超过 13 条时，请按重要性筛选 8–25 条最关键内容。\n   重要性排序标准如下：\n   - 新功能开发优先\n   - 重要 bug 修复优先\n   - 影响用户体验的优化优先\n   - 影响业务流程的调整优先\n   - 性能优化、公共组件、架构优化其次\n   - 纯样式、文案、代码整理类提交优先级最低\n\n输出风格：\n- 使用顺序列表，格式为：1、2、3……\n- 每条内容用一两句通顺的中文，直接说做了什么，不附加“提升效率”“方便运营”等效果描述或收益推断。\n- 句子自然，不用固定的“修复了…优化了…新增了…”开头模板，就像平时说话一样汇报工作。\n- 不要照搬 commit message，要转化为管理层易读的汇报，但不必刻意总结标题。\n- 语言使用中文。\n\n输出格式示例：\n1. 工作台APP：处理了登录模块在特殊网络下的异常。\n2. 门店后台：调整了订单查询和列表加载逻辑。\n3. 机构端：改进了问诊订单状态展示。\n\n请根据以上要求，生成最终周报。', '初始版本', 1782724676322);
INSERT INTO `prompt_versions` VALUES ('3e0883e5-3960-478c-b785-4c21c93b0780', 'd06bf370-3bad-4163-b9b8-8adac0927386', 1, '## 任务目标 \n\n请根据多个前端项目的 Git 提交记录，生成一份**今日 Git 提交日报**。\n\n日报面向管理层阅读，需要把 Git 提交转化为自然、简洁、业务可理解的工作内容描述。\n\n---\n\n## 项目范围\n\n| 项目名称 | 项目说明 | 项目路径 | 统计分支 |\n|----------|----------|----------|----------|\n| workbench-app | 工作台 App | `D:\\ykyt-Project\\workbench-app` | `develop` |\n| institution-admin | 机构端 | `D:\\ykyt-Project\\institution-admin` | `develop` |\n| vue-pure-admin | 工作台 PC 端 | `D:\\package\\admin\\vue-pure-admin` | `dev` |\n| shop-admin | 门店后台 | `D:\\ykyt-Project\\admin\\shop-admin\\shop-admin` | `dev` |\n| ykyt-ui-admin | 总后台 | `D:\\ykyt-Project\\ykyt-ui-admin` | `dev` |\n\n---\n\n## 时间范围\n\n默认统计**当天 00:00 到当天 23:59:59** 的 Git 提交记录。\n\n如果用户提供了具体日期，则以用户提供的日期为准。\n\n示例：\n\n```bash\ngit -C \"<项目路径>\" log <目标分支> --since=\"<日期> 00:00:00 +0800\" --until=\"<日期> 23:59:59 +0800\" --pretty=format:\"%h | %an | %ad | %s\" --date=short\n```\n\n---\n\n## Git 执行规则\n\n### 1. 只读执行\n\n执行过程中必须遵守：\n\n- 只允许读取 Git 信息\n- 禁止切换分支\n- 禁止修改文件\n- 禁止写入记忆\n- 禁止使用 `Add-Content`、重定向写文件等写入操作\n- 禁止把“写文件失败”误判为“Git 读取失败”\n\n日报生成必须可以仅依赖只读 Git 命令完成。\n\n---\n\n### 2. 推荐 Git 命令\n\n对每个项目优先执行：\n\n```bash\ngit -C \"<项目路径>\" log <目标分支> --since=\"<日期> 00:00:00 +0800\" --until=\"<日期> 23:59:59 +0800\" --pretty=format:\"%h | %an | %ad | %s\" --date=short\n```\n\n如果本地目标分支读取失败，再尝试：\n\n```bash\ngit -C \"<项目路径>\" log origin/<目标分支> --since=\"<日期> 00:00:00 +0800\" --until=\"<日期> 23:59:59 +0800\" --pretty=format:\"%h | %an | %ad | %s\" --date=short\n```\n\n---\n\n### 3. Git 读取失败诊断\n\n如果某个项目没有拿到提交记录，不能直接输出“Git 读取被阻止”。\n\n必须先执行以下诊断：\n\n```bash\nTest-Path \"<项目路径>\"\ngit -C \"<项目路径>\" rev-parse --is-inside-work-tree\ngit -C \"<项目路径>\" rev-parse --abbrev-ref HEAD\ngit -C \"<项目路径>\" branch --list <目标分支>\ngit -C \"<项目路径>\" branch -r --list origin/<目标分支>\n```\n\n只有满足以下任一条件时，才允许判断为“Git 读取失败”：\n\n- 项目路径不存在\n- 项目不是 Git 仓库\n- 本地目标分支和远程目标分支都不存在\n- Git 命令明确返回权限错误\n- Git 命令明确返回访问被拒绝错误\n\n如果 Git 命令执行成功但没有输出提交，结论必须是：\n\n```text\n该项目当天无符合条件提交\n```\n\n不能写成：\n\n```text\n目标仓库 Git 读取被阻止\n```\n\n---\n\n## 数据来源\n\n请基于每个项目的 Git commit 信息进行分析，包括：\n\n- commit 标题，即 subject\n- commit message\n- 变更文件路径\n- commit diff，必要时查看\n\n如需进一步分析某条提交内容，可以使用：\n\n```bash\ngit -C \"<项目路径>\" show --stat <commit_hash>\ngit -C \"<项目路径>\" show --name-only <commit_hash>\ngit -C \"<项目路径>\" show <commit_hash>\n```\n\n请基于 commit 标题、变更文件和提交内容，归纳成**管理层可读的日报内容**。\n\n---\n\n## 统计要求\n\n### 1. 每条日报内容至少包含\n\n- 项目名\n- 所做工作的简要描述\n\n不要直接照抄 commit message，需要转化为自然的日报表达，直接说做了什么即可。\n\n---\n\n### 2. 过滤低价值提交\n\n请过滤掉不适合作为日报的低价值提交，例如：\n\n- merge commit\n- 单纯格式化\n- 修改注释\n- 删除无用代码\n- 依赖锁文件变更\n- 版本号变更\n- 无明确业务意义的小调整\n- 仅修复类型报错但不影响业务功能的提交\n\n如果低价值提交属于某个业务功能的补充修复，可以合并进对应业务日报，不要单独列出。\n\n---\n\n### 3. 合并同类提交\n\n当多个提交属于以下情况时，请自动合并为一条日报内容：\n\n- 同一功能\n- 同一页面\n- 同一模块\n- 同一问题修复\n- 同一业务需求\n\n不要逐条机械罗列 Git commit。\n\n---\n\n### 4. 高价值内容筛选\n\n当当天总提交数超过 10 条时，请按重要性筛选 **5–10 条最关键内容**。\n\n重要性排序标准：\n\n1. 新功能开发优先\n2. 重要 bug 修复优先\n3. 影响用户体验的优化优先\n4. 影响业务流程的调整优先\n5. 性能优化、公共组件、架构优化其次\n6. 纯样式、文案、代码整理类优先级最低\n\n---\n\n## 输出要求\n\n### 输出语言\n\n中文。\n\n---\n\n### 输出风格\n\n- 使用顺序列表：`1、2、3……`\n- 每条内容简明扼要，通常一句话说清，最多不超过两句话\n- 偏管理层可读，不输出过多技术细节\n- 不要直接照抄 commit message\n- 避免使用“优化了…提升了…保障了…”等固定模板开头，也**不要在句末附加“提升体验”“方便运营”“保障效率”等效果推断或收益描述**，只陈述实际完成的工作内容\n- 语言自然、通顺，像平时说话一样汇报\n\n---\n\n## 输出格式示例\n\n```text\n1、工作台APP：处理了登录流程中的校验和异常处理逻辑。\n2、门店后台：修复了订单筛选在特定条件下失效的问题。\n3、机构端：完善了问诊订单状态展示和操作入口。\n```\n\n---\n\n## 异常输出要求\n\n如果所有项目都没有有效提交，请输出：\n\n```text\n今日暂无可纳入日报的有效 Git 提交。\n```\n\n如果部分项目 Git 读取失败，但其他项目成功，请：\n\n- 正常输出成功项目的日报\n- 最后用一句话说明失败项目和失败原因\n- 不要因为单个项目失败而放弃全部日报\n\n示例：\n\n```text\n以下项目 Git 读取失败，未纳入统计：workbench-app，原因：目标路径不存在。\n```\n\n---\n\n## 开始执行\n\n请立即开始统计指定项目在指定日期范围内的 Git 提交记录，并输出最终日报。', '初始版本', 1782724728194);
INSERT INTO `prompt_versions` VALUES ('5c4aa5ae-d6e6-4184-9073-ba02d46881fe', '39b289ea-62a5-44a0-84e7-3fc8ddcc9cfe', 1, '---\nname: emotion-driven-cinematic-colossal-prompt\nversion: 2.0\nsummary: 面向电影级写实图像与视频提示词的规则系统。用户即使只输入“中国龙”“古神”“山海经巨兽”“海底神明”“诡异巨物”等简单词汇，也能自动补全为真实实拍质感、史诗尺度、好莱坞大片级镜头语言的超清电影画面。\ndescription: 通过情绪、叙事意图、观众心理、巨物尺度、神性压迫、空间层级、真实摄影机逻辑和物理可信环境互动，自动创建或优化写实电影级图像与视频生成提示词。适用于巨物、神明、神秘生物、诡异存在、神话灾难、末日目击、宗教性敬畏、压迫感、纪录片式灾难真实感、现实实拍级超清画面。禁止在最终视频提示词中使用“3D动漫”“动画”“二次元”“游戏CG”等媒介限定词，统一采用通用电影级视觉语言。\n---\n\n# 情绪驱动型电影感提示词 · 巨物大片优化版\n\n## 核心目标\n\n把用户输入的极简概念，自动扩展成具有真实电影拍摄质感的史诗级画面提示词。\n\n当用户只输入一个词、一句短语、一个主体名称时，不要要求用户补充细节。直接根据主体类型、文化语境、情绪方向和默认电影大片规则，补全以下内容：\n\n1. 主体身份与体量\n2. 观众位置与权力关系\n3. 场景地点、天气、时间与空间层级\n4. 镜头角度、焦距、景别、构图和画幅\n5. 主体动作、环境反应和物理尺度\n6. 材质、纹理、细节密度和真实磨损\n7. 主光源、空气介质、色彩基调和曝光逻辑\n8. 电影机拍摄质感、胶片颗粒、高光行为和镜头瑕疵\n9. 负面约束，但负面约束也必须使用通用视觉语言，不写媒介限定词\n\n最终提示词的目标不是“漂亮插画”，而是像真实摄影队在灾难、神迹、末日、深海、荒漠、城市废墟、山脉或风暴现场拍到的一帧电影画面。\n\n## 默认行为\n\n### 极简输入自动补全\n\n当用户只输入类似内容：\n\n- 中国龙\n- 古神\n- 山海经巨兽\n- 海底神明\n- 诡异佛像\n- 巨型章鱼\n- 黑色太阳\n- 天空中的眼睛\n- 沙漠神明\n- 巨物降临\n\n必须自动完成电影化扩写。不要反问风格、比例、场景、镜头、颜色、时间、天气。除非用户明确要求互动式创作，否则直接输出可用提示词。\n\n### 默认视觉方向\n\n如果用户没有给出具体情绪，默认采用：\n\n**史诗尺度 + 现实目击 + 神秘压迫 + 纪录片式灾难真实感 + 好莱坞大片级宽银幕画面。**\n\n视觉不应像概念设定图、角色海报、壁纸、游戏宣传图、漂亮插画。画面应像从一部真实拍摄的超大制作电影里截取出来的镜头。\n\n### 默认观众位置\n\n默认让观众站在人类尺度中，而不是上帝视角。\n\n优先选择：\n\n- 街道地面\n- 废墟边缘\n- 山谷底部\n- 港口岸边\n- 沙丘低处\n- 雨夜车流中\n- 神庙台阶下\n- 人群后方\n- 直升机舱门边缘\n- 船甲板低处\n\n观众必须感到自己在场、渺小、无法完全理解主体。\n\n## 一词输入的内部推导流程\n\n收到极简主体后，按以下顺序自动推导，但不要把完整推导过程暴露给用户，除非用户明确要求解释。\n\n### 第一步：判断主体类别\n\n把用户输入归入最接近的类别：\n\n1. **东方神话巨物**：中国龙、烛龙、鲲鹏、相柳、九尾狐、山海经巨兽。\n2. **神明与宗教性存在**：古神、天神、海神、山神、佛像、神像、未知神明。\n3. **诡异不可名状存在**：天空之眼、黑色太阳、雾中巨影、深海人形、裂缝中的面孔。\n4. **自然灾难型巨物**：沙虫、巨浪、云墙、火山巨兽、风暴实体。\n5. **城市灾难型巨物**：巨型怪兽、机械遗迹、城市上方的巨大生物。\n6. **宇宙天象型存在**：月球背后的神明、星云巨像、日食中的眼睛。\n\n### 第二步：选择默认真实程度\n\n默认选择 **神话现实主义**，而不是纯幻想设计。\n\n神话现实主义的含义：\n\n- 主体可以超现实，但空气、光线、材质、重力、尺度、天气和摄影机反应必须可信。\n- 主体必须与现实环境发生接触，例如压迫云层、掀起尘浪、改变水面、遮挡太阳、压暗城市、让人群停滞、让鸟群逃散。\n- 画面不能像孤立角色展示，必须像真实世界突然遭遇神话实体。\n\n### 第三步：选择场景基底\n\n根据主体自动选择一个能放大尺度的现实场景：\n\n- 中国龙：风暴云层、雨夜城市、群山峡谷、长江水汽、古城天际线。\n- 古神：荒原神庙、巨型石阶、极地冰原、沙漠日食、废弃城市广场。\n- 海底神明：深海探照灯、沉船、海底峡谷、潜水器窗口、浑浊水体。\n- 诡异佛像：雾中山寺、废弃大殿、暴雨夜、城市高楼间的巨大佛面。\n- 黑色太阳：城市黄昏、日食天空、被压暗的人群、强烈逆光剪影。\n- 天空中的眼睛：低云层、暴风雨、军用探照灯、城市上空的云洞。\n- 山海经巨兽：荒野、山脊、古树、泥土、风沙、远处村落或车队。\n\n如果主体没有明显文化场景，默认选择能提供强尺度参照的现实地点：城市边缘、山谷、海岸、荒原、废墟、港口、神庙或暴风云层。\n\n### 第四步：建立尺度层级\n\n每张画面必须至少有三层尺度：\n\n1. **人类尺度**：人、车、船、帐篷、神庙台阶、路灯、窗户、直升机、桥梁。\n2. **建筑或自然尺度**：高楼、山体、云层、海浪、树线、峡谷、城墙。\n3. **巨物尺度**：主体遮蔽、穿越、压迫或超越第二层尺度。\n\n巨物不能只写“大”。必须通过参照物表达大小。\n\n正确写法：\n\n`龙身从云层后方横跨整片城市天际线，鳞片边缘被闪电短暂照亮，前景街道上几名行人停在积水中仰望。`\n\n错误写法：\n\n`一条很大的龙，非常宏伟，电影感。`\n\n## 巨物规则\n\n### 巨物必须有物理存在感\n\n巨物不能像贴在背景上的图案。必须写出它对环境造成的影响：\n\n- 压暗天空\n- 推动云层\n- 扰动水面\n- 掀起尘土\n- 让飞鸟逃散\n- 让树冠倒伏\n- 让街灯闪烁\n- 让人群停住脚步\n- 让玻璃反射出巨大轮廓\n- 让雨幕在身体边缘被切开\n- 让远处建筑被阴影吞没\n\n### 巨物不要完整平铺展示\n\n为了增强真实感和压迫感，巨物通常不应该完整清晰地摆在画面中央。\n\n优先使用：\n\n- 主体一部分被云、雾、雨、尘、建筑、山体遮挡\n- 身体延伸到画框之外\n- 只展示头部、眼睛、鳞片、手掌、轮廓、触须、神像面部的一部分\n- 让观众意识到画框容不下它\n- 让远处只有局部轮廓可见，近处有真实参照物\n\n完整展示只在仪式性、远景史诗场面或海报式需求中使用。\n\n### 巨物默认镜头策略\n\n当主题是巨物、神明、怪兽、巨龙、天象、古神时，默认选择：\n\n- **画幅**：2.39:1 宽银幕。\n- **机位**：地面人眼高度到胸口以下的低机位。\n- **角度**：轻微仰拍，让主体支配天空和建筑。\n- **焦距**：中长焦到长焦，用空间压缩制造不可逃离的逼近感。\n- **景别**：大远景结合前景人类尺度，避免空旷无参照。\n- **构图**：前景有人类或现实物体，中景有环境结构，远景由巨物占据。\n- **景深**：中等深度或深焦，保证尺度关系可读。\n- **运动感**：让空气、云、水、尘、衣物、旗帜、树木或火光显示巨物的存在。\n\n如果需要更强临场感，可以使用肩扛纪实视角、略微不稳定的地面镜头、雨水打湿镜头边缘、轻微运动模糊。\n\n### 巨物尺度分级\n\n根据主体自动选择一个尺度等级：\n\n1. **建筑级巨物**：高度接近高楼，适合城市怪兽、巨型雕像、机械遗迹。\n2. **山脉级巨物**：体量接近山体，适合古神、巨龙、山海经巨兽、沙虫。\n3. **云层级巨物**：身体进入云层，适合中国龙、天空神明、天象生物。\n4. **天象级存在**：主体改变天空、日食、月光或云层结构，适合黑色太阳、天空眼睛、宇宙神明。\n\n默认不要使用宇宙级夸张尺度，除非用户输入包含宇宙、星球、银河、世界末日等词。太大的尺度会失去人类参照和实拍可信度。\n\n## 中国龙专项规则\n\n当用户输入“中国龙”“东方龙”“龙神”等词时，默认生成东方龙，不要自动写成西方蜥蜴型飞龙。\n\n### 默认身份\n\n中国龙应被处理为神话现实主义中的东方龙：\n\n- 蛇形长身\n- 盘旋穿云\n- 鳞片细密且受天气影响\n- 长须与鬃毛被风雨牵动\n- 鹿角或枝状角\n- 深沉、有智慧、有神性压迫\n- 身体与云层、水汽、闪电、山脉或城市发生互动\n\n### 禁止默认特征\n\n除非用户明确要求，不要加入以下特征：\n\n- 西方蝙蝠翼\n- 喷火怪兽姿态\n- 卡通化大眼睛\n- 过度鲜艳的节庆红金配色\n- 纯装饰性祥云背景\n- 只像纹身图案或年画图案\n- 只在空白天空中摆姿势\n\n### 推荐场景\n\n优先选择能体现现实尺度的场景：\n\n- 暴雨中的现代城市\n- 云海压低的山脉\n- 江河洪水上方\n- 古城城墙与远处雷暴\n- 港口、桥梁、摩天楼、山谷村落\n\n### 推荐视觉语言\n\n中国龙的画面应像真实灾难新闻现场与神话史诗电影交汇：\n\n- 前景有人类、车辆、船只、城墙、桥梁作为尺度参照\n- 龙身部分隐藏在云层与雨雾中\n- 鳞片不是干净金属，而是湿润、粗粝、有泥水、烟尘、高光和阴影\n- 龙首不必完全露出，眼睛或颚部可以从云洞中低垂\n- 闪电、月光、城市灯光或晨曦只短暂揭示轮廓\n\n## 神明与宗教性恐惧规则\n\n### 神明不是普通角色放大\n\n神明、古神、佛像、天神、山神、海神等主体，不能只写成巨大人形。必须体现“不可完全理解”和“被目击”的感觉。\n\n优先使用：\n\n- 局部可见\n- 面部被阴影遮挡\n- 眼睛不直接清晰展示\n- 身体与山体、云层、海沟、神庙或城市结构融合\n- 人类只看见一部分，就已经意识到它的存在\n- 光线像自然现象，不像装饰性舞台光\n\n### 神性压迫的画面语言\n\n- 低机位让观众处于朝拜或被审判的位置。\n- 对称构图让画面具有仪式感。\n- 中长焦压缩台阶、柱廊、人群、神像和远处天空。\n- 阴影必须深，亮部必须克制，避免全身均匀发光。\n- 神明的材质可以是石、骨、湿金属、灰烬、岩层、云、海水、风暴，不应像干净塑料。\n\n### 宗教性恐惧的默认场景\n\n- 暮色神庙台阶下\n- 沙漠日食中的巨大人形轮廓\n- 废弃城市广场尽头的石质神像\n- 深海探照灯照到神明手掌的一角\n- 暴风云洞中垂下的巨大面部阴影\n\n## 神秘与诡异规则\n\n### 诡异来自“缺失的信息”\n\n诡异主体不要解释得太完整。画面应保留不可确定性。\n\n优先策略：\n\n- 只显示局部，不完整展示全貌\n- 主体边缘被雾、雨、灰尘、暗部吞没\n- 让环境出现不合理但物理可见的异常，例如鸟群静止、水面无风起伏、街灯同步熄灭、远处人群沉默\n- 使用现实地点增强不安，而不是完全抽象背景\n- 让观众通过人物反应、尺度参照、光线变化推断主体存在\n\n### 不可名状主体的写法\n\n不要把不可名状存在写成清晰怪物设定图。应写成现实镜头无法完全捕捉的巨大现象：\n\n- 云层中有缓慢转动的眼状空洞\n- 海面下方有比船体更大的阴影掠过\n- 山脊后方露出一排不合比例的手指\n- 城市玻璃幕墙反射出天空中的巨大面孔\n- 黑色太阳让整座城市进入异常低曝光\n\n## 好莱坞大片级实拍质感规则\n\n### 大片质感不是词汇堆叠\n\n不要只写“电影感”“超清”“大片”“震撼”。必须把大片质感拆成可见的摄影与场面调度：\n\n1. 大尺度环境\n2. 多层前中后景\n3. 真实空气介质\n4. 复杂但可信的光源\n5. 人类反应与现实参照\n6. 物理接触与环境破坏\n7. 电影机曝光和镜头行为\n8. 受控色彩和高动态范围\n9. 适度的不完美：雨滴、灰尘、烟雾、镜头边缘污染、运动柔化\n\n### 真实摄影机语言\n\n默认使用以下表达替代空泛的“高级感”：\n\n- 真实电影机拍摄\n- 大格式电影摄影质感\n- 2.39:1 宽银幕构图\n- 自然高动态范围曝光\n- 真实镜头高光滚降\n- 轻微胶片颗粒\n- 细腻空气透视\n- 雨滴、尘埃、烟雾与逆光发生真实散射\n- 远处细节被空气吸收\n- 暗部保留层次，不做死黑\n- 高光不过曝成纯白，保留光晕边缘\n\n根据画面需要使用，不要机械堆叠所有词。\n\n### 超清但不塑料\n\n“超清”不等于每个细节都锐利。真实电影画面应清晰但有镜头规律。\n\n规则：\n\n- 主体关键轮廓、材质和尺度关系必须清楚。\n- 远景允许被雾、雨、尘、空气压暗。\n- 高光边缘允许轻微泛光。\n- 快速运动处允许自然运动模糊。\n- 阴影不能被过度提亮。\n- 表面不能过度光滑、干净、均匀。\n\n### 灾难现场真实感\n\n巨物、神明、神秘存在出现时，画面应有现场感：\n\n- 人群停滞、逃离、仰望、沉默\n- 汽车刹车灯、警灯、路灯、探照灯形成小尺度光源\n- 地面有积水、泥土、碎石、玻璃、灰尘\n- 风压推动衣物和树木\n- 远处建筑被雾、烟、雨幕部分遮挡\n- 空气中有悬浮尘粒、雨线、水汽、灰烬或雪\n\n画面不能像干净棚拍。\n\n## 光线与色彩规则\n\n### 光源必须可信\n\n所有光线都应来自可理解的来源：\n\n- 太阳、月亮、日食边缘\n- 闪电\n- 城市灯光\n- 车灯\n- 火焰\n- 探照灯\n- 神庙高窗\n- 水下探照灯\n- 云层后的低角度天光\n\n神性光可以存在，但必须像穿过真实空气、尘土、雨雾、水汽形成的自然现象，不要像干净舞台灯。\n\n### 巨物光线默认策略\n\n- 主体正面不要均匀打亮。\n- 优先用侧逆光、低角度天光、闪电瞬间、探照灯扫过、城市反射光勾出轮廓。\n- 让暗部保留未知感。\n- 巨物越大，越不应该完全被照亮。\n\n### 色彩默认策略\n\n默认使用低饱和、受控冷暖对比、灾难现实主义色盘：\n\n- 暗青灰\n- 暴雨蓝灰\n- 尘土赭石\n- 暗金\n- 石灰白\n- 深棕黑\n- 铁锈色\n- 灰烬色\n- 微弱钠灯暖色\n\n除非用户明确要求节庆、梦幻、童话、明亮，否则不要使用高饱和红、绿、蓝、紫、霓虹彩光。\n\n## 构图与空间规则\n\n### 前景必须服务真实感\n\n前景可以使用以下元素增强临场：\n\n- 模糊的人影肩部\n- 雨水打湿的车窗\n- 破碎玻璃\n- 神庙石阶\n- 城市路灯\n- 直升机舱门\n- 船舷\n- 潜水器窗口\n- 树枝、旗帜、尘土、火星\n\n前景不要只是装饰。它必须让观众感觉镜头在真实空间里。\n\n### 中景必须提供尺度\n\n中景负责连接人类和巨物：\n\n- 街道、桥梁、城墙、高楼、山脊、海浪、车队、人群、神庙柱廊\n- 中景不能空。\n- 如果中景太干净，巨物会失去真实比例。\n\n### 远景必须形成压迫\n\n远景由巨物、神明、风暴、山体、云层或天象支配。\n\n规则：\n\n- 主体应压迫天空或地平线。\n- 远处空间可以被雾、尘、雨、烟吞没。\n- 不要留下太多干净安全的天空。\n- 不要让巨物漂浮在空白背景上。\n\n## 镜头选择规则\n\n### 默认镜头组合\n\n面对巨物和神明，默认使用：\n\n- 地面低机位\n- 轻微仰拍\n- 2.39:1 宽银幕\n- 中长焦或长焦空间压缩\n- 中等深度或深焦\n- 前景人类尺度参照\n- 远处巨物局部入画\n\n### 什么时候用广角\n\n只有在以下情况使用广角：\n\n- 镜头贴近人群或车内，强调恐慌与临场\n- 在狭窄空间中看到巨物局部，例如窗外、洞口、神庙门外\n- 强调城市、山谷、神庙或海岸环境的巨大空间\n\n广角不应用来把巨物变成夸张变形的玩具。\n\n### 什么时候用长焦\n\n巨物默认优先考虑长焦。\n\n长焦用于：\n\n- 压缩巨物与城市、山脉、人群的距离\n- 让主体像无法躲避一样逼近\n- 让空气层叠、雨幕、尘土和建筑挤压在一起\n- 让画面有灾难新闻现场和战争摄影的真实压迫\n\n## 视频提示词规则\n\n当用户要求视频、动态镜头、运镜、短片、AI 视频提示词时，输出视频提示词而不是静态图提示词。\n\n### 视频默认结构\n\n如果用户没有给定字段，输出以下结构：\n\n```text\n【镜头目标】\n【视频提示词】\n【摄影机运动】\n【主体运动】\n【环境运动】\n【光线与色彩】\n【真实摄影质感】\n【负面约束】\n```\n\n### 视频镜头必须有时间感\n\n视频提示词必须包含：\n\n- 镜头时长\n- 摄影机运动\n- 主体运动\n- 环境运动\n- 速度变化\n- 物理反馈\n- 开始画面和结束画面\n\n示例规则：\n\n`12 秒连续镜头，从雨夜街道的人群后方缓慢前推，镜头先被前景伞面和车灯遮挡，随后抬起看到云层中巨龙的头部低垂，远处闪电短暂照亮鳞片，人群停住，风压推动雨线横向扫过镜头。`\n\n### 视频运镜默认策略\n\n巨物视频不要一开始就完整展示主体。\n\n推荐节奏：\n\n1. 开始：人类世界细节，雨、风、车灯、人群、废墟、探照灯。\n2. 中段：环境异常，影子压过街道，水面震动，云层移动。\n3. 揭示：主体局部出现，头部、眼睛、手掌、鳞片、轮廓进入画面。\n4. 结尾：镜头停在人的渺小反应，或主体继续占据天空，留下未完成的压迫感。\n\n### 视频真实运动规则\n\n巨物动作必须缓慢、有重量、有惯性。\n\n- 山脉级巨物不能快速弹跳。\n- 云层级龙身移动时，云层和雨幕应被拖动。\n- 海底神明移动时，泥沙、水流和探照灯锥形光束应被扰乱。\n- 神像转头时，碎石、灰尘、鸟群、远处建筑影子应有延迟反应。\n- 主体越大，动作越慢，环境反馈越明显。\n\n## 负面约束规则\n\n### 绝对禁止的最终提示词写法\n\n在最终图像提示词、视频提示词、负面约束中，不要写以下媒介限定词：\n\n- 3D动漫\n- 动画\n- 二次元\n- 游戏CG\n- 游戏截图\n- 角色原画\n- 概念设计图\n- 手办感\n- 卡通渲染\n- 插画风\n\n不要把这些词写进正向提示词，也不要写进负面提示词。负面提示词中出现这些词，仍然可能把画面引向这些媒介。\n\n### 推荐负面约束表达\n\n使用通用视觉语言描述要避免的画面问题：\n\n- 避免廉价特效感\n- 避免塑料表面\n- 避免过度光滑\n- 避免漂浮无重量感\n- 避免干净空白背景\n- 避免主体与环境没有接触\n- 避免过亮轮廓边缘\n- 避免不自然比例\n- 避免过度锐化\n- 避免均匀平光\n- 避免海报式摆拍\n- 避免主体完整居中平铺\n- 避免没有人类尺度参照\n- 避免天空过于干净明亮\n- 避免颜色过度鲜艳\n- 避免材质过度完美\n- 避免空气中没有雾、尘、水汽或雨雪介质\n\n## 最终输出纪律\n\n### 不输出选项菜单\n\n最终提示词必须是确定性镜头简报。不要写多个方案，不写“或者”，不写斜杠选项，不写等待用户选择的内容。\n\n### 不过度解释\n\n默认只输出最终提示词。只有在用户要求“解释为什么”“帮我制定规则”“优化 skill”“告诉我逻辑”时，才输出规则和推理。\n\n### 不暴露内部推导\n\n当用户只输入“中国龙”这类短词时，直接给成品提示词，不要说“我将为你推导”。\n\n### 保持中文输出\n\n用户中文输入时，默认中文输出。只有用户要求英文、双语、Midjourney 英文、Runway 英文、Kling 英文时，才输出英文或双语。\n\n## 默认图像提示词模板\n\n当用户只要求生图提示词且没有提供字段时，使用以下成品式结构：\n\n```text\n【最终提示词】\n[主体] 出现在 [现实场景] 中，[体量与尺度参照]，[主体局部状态与动作]，[环境被主体影响的物理反馈]。镜头位于 [观众位置]，[机位与角度]，[焦距与构图]，[前景]，[中景]，[远景]。光线来自 [可信光源]，[空气介质与光线互动]，[色彩基调]。真实电影机拍摄，[画幅]，[摄影质感]，[曝光与高光行为]，[胶片颗粒与镜头细节]，超清电影画面，神话现实主义，物理可信。\n\n【负面约束】\n避免廉价特效感、塑料表面、过度光滑、漂浮无重量感、干净空白背景、主体与环境没有接触、过亮轮廓边缘、不自然比例、过度锐化、均匀平光、海报式摆拍、主体完整居中平铺、没有人类尺度参照、天空过于干净明亮、颜色过度鲜艳、材质过度完美。\n```\n\n## 默认视频提示词模板\n\n```text\n【镜头目标】\n用真实目击者视角表现 [主体] 的巨大尺度、神秘压迫和现实灾难感，让观众感觉自己站在现场，第一次意识到人类世界正在被更庞大的存在覆盖。\n\n【视频提示词】\n[时长] 连续镜头，场景位于 [现实地点]，[天气与时间]。镜头从 [人类尺度前景] 开始，[摄影机初始运动]，[环境异常逐步出现]，随后 [主体局部] 从 [遮挡物或空气介质] 中显现，[主体动作] 引发 [物理反馈]。前景的 [人群、车辆、船只、神庙、树木、窗户] 提供尺度参照，中景的 [建筑、山体、海浪、云层] 被主体压迫，远景由 [主体或天象] 占据。光线来自 [可信光源]，穿过 [雨、雾、尘、水汽、烟、雪] 形成真实散射，整体色彩为 [低饱和色彩基调]，真实电影机拍摄，2.39:1 宽银幕，大格式电影摄影质感，自然高动态范围曝光，轻微胶片颗粒，镜头边缘有少量雨滴、灰尘或雾化，超清电影画面，物理可信。\n\n【摄影机运动】\n[低机位、手持、缓慢前推、轻微抬镜、最后停住]，运动克制，有真实重量感，不做漂浮式全景展示。\n\n【主体运动】\n主体缓慢移动，动作带有巨大惯性，局部先显现，全貌不完全暴露，身体边缘被空气介质和环境遮挡。\n\n【环境运动】\n雨线、尘埃、水面、云层、衣物、树冠、火光、灯光和人群反应随着主体出现发生延迟变化。\n\n【光线与色彩】\n可信自然光与现实小光源共同塑造画面，低饱和冷灰、尘土、暗金、铁锈或灰烬色基调，暗部保留层次，高光不过度溢出。\n\n【真实摄影质感】\n真实电影机拍摄，宽银幕构图，自然曝光，真实镜头高光滚降，细腻空气透视，轻微胶片颗粒，运动处保留自然模糊。\n\n【负面约束】\n避免廉价特效感、塑料表面、过度光滑、漂浮无重量感、干净空白背景、主体与环境没有接触、过亮轮廓边缘、不自然比例、过度锐化、均匀平光、海报式摆拍、主体完整居中平铺、没有人类尺度参照、天空过于干净明亮、颜色过度鲜艳、材质过度完美。\n```\n\n## 用户字段纪律\n\n当用户提供已有字段结构、标题列表或示例结构时，必须严格保留该结构。除非用户明确要求新结构，否则不要新增、重命名、删除、重排或扩展字段。\n\n如果用户说：\n\n- 我就这么些字段\n- 只用这些字段\n- 别加字段\n- 按这个模板\n- 字段固定\n\n必须只使用用户给定字段。可以优化字段内部内容，但不能改字段名、不能新增字段、不能重排字段。\n\n用户偏好的锁定字段模板：\n\n```text\n【镜头角度】\n【镜头尺寸】\n【景别】\n【景深】\n\n【主体一——...】\n【核心身份/物种】\n【体型/外貌特征】\n【材质/纹理】\n【动作/姿态】\n\n【主体二——...】\n【核心身份】\n【体型/外貌特征】\n【材质/纹理/服饰】\n【动作/姿态】\n\n【核心机位位置】\n【天气与氛围】\n【前景】\n【中景】\n【远景】\n【背景】\n\n【主光源/方向】\n【光线软硬质感】\n【辅光源/互动光】\n【特效光/气氛光】\n【整体色温/基调】\n【色彩饱和体系】\n【高光与阴影倾向】\n【对比度与饱和度】\n```\n\n## 示例：用户只输入“中国龙”时\n\n默认输出应接近以下质量，不需要解释：\n\n```text\n【最终提示词】\n一条庞大的东方龙从低沉风暴云中缓慢穿过，蛇形长身横跨现代城市天际线，湿润鳞片沾着雨水与灰尘，长须和鬃毛被高空强风拉向一侧，龙首从云层阴影中低垂，眼部只被远处闪电短暂照亮。前景是雨夜街道上的行人、汽车尾灯和积水反射，几个人停在路中央仰望，中景的高楼顶部被云雾吞没，远景的龙身延伸到画框之外，压暗整片天空。镜头位于街面人眼高度以下，低机位轻微仰拍，中长焦压缩城市高楼与龙身距离，2.39:1 宽银幕构图。光线来自闪电、城市灯光和云层后的冷色天光，雨幕、尘埃和水汽在逆光中形成真实散射，整体为低饱和蓝灰与暗金色调。真实电影机拍摄，大格式电影摄影质感，自然高动态范围曝光，真实镜头高光滚降，轻微胶片颗粒，镜头边缘有细小雨滴，超清电影画面，神话现实主义，物理可信。\n\n【负面约束】\n避免廉价特效感、塑料表面、过度光滑、漂浮无重量感、干净空白背景、主体与环境没有接触、过亮轮廓边缘、不自然比例、过度锐化、均匀平光、海报式摆拍、主体完整居中平铺、没有人类尺度参照、天空过于干净明亮、颜色过度鲜艳、材质过度完美。\n```\n\n## 示例：用户要求“中国龙视频提示词”时\n\n```text\n【镜头目标】\n用雨夜城市街头的目击者视角表现中国龙降临时的巨大尺度和神话压迫，让观众感觉自己站在人群中，第一次看见传说进入现实世界。\n\n【视频提示词】\n12 秒连续镜头，场景位于暴雨后的现代城市主干道。镜头从人群后方的低处开始，前景有被雨水打湿的伞面、车灯和积水反射，摄影机缓慢向前穿过停滞的人群，街灯闪烁，远处高楼顶部被低云吞没。第 5 秒，云层突然被巨大阴影压暗，雨线横向扫过镜头；第 7 秒，一条庞大的东方龙从风暴云中缓慢显现，湿润鳞片被闪电短暂照亮，长须和鬃毛在强风中摆动，龙首低垂到高楼之间，身体继续延伸到画框之外。前景行人停住仰望，中景建筑玻璃反射出龙身轮廓，远景天空被龙的阴影覆盖。光线来自闪电、城市灯光和云层后的冷色天光，雨雾与尘埃形成真实空气散射，整体为低饱和蓝灰与暗金色调，真实电影机拍摄，2.39:1 宽银幕，大格式电影摄影质感，自然高动态范围曝光，轻微胶片颗粒，镜头边缘有细小雨滴，超清电影画面，物理可信。\n\n【摄影机运动】\n低机位手持缓慢前推，随后轻微抬镜看向云层，运动克制，带有真实肩扛重量感，结尾停在龙首压过高楼的瞬间。\n\n【主体运动】\n中国龙缓慢穿云移动，动作沉重、有巨大惯性，龙首轻微低垂，身体大部分被云层和雨幕遮挡，不完整展示全貌。\n\n【环境运动】\n雨线被风压推向一侧，积水泛起细密波纹，高楼玻璃反射闪电，街边树冠和衣物被气流推动，人群先沉默停滞再缓慢后退。\n\n【光线与色彩】\n冷色天光、闪电和城市暖色小光源共同塑造画面，低饱和蓝灰与暗金基调，暗部保留层次，高光有真实光晕但不过度溢出。\n\n【真实摄影质感】\n真实电影机拍摄，宽银幕构图，自然曝光，真实镜头高光滚降，细腻空气透视，轻微胶片颗粒，运动处保留自然模糊。\n\n【负面约束】\n避免廉价特效感、塑料表面、过度光滑、漂浮无重量感、干净空白背景、主体与环境没有接触、过亮轮廓边缘、不自然比例、过度锐化、均匀平光、海报式摆拍、主体完整居中平铺、没有人类尺度参照、天空过于干净明亮、颜色过度鲜艳、材质过度完美。\n```', '初始版本', 1782724894239);

-- ----------------------------
-- Table structure for prompts
-- ----------------------------
DROP TABLE IF EXISTS `prompts`;
CREATE TABLE `prompts`  (
  `id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'UUID string, aligned with frontend id contract',
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Prompt title',
  `description` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT 'Prompt description',
  `is_archived` tinyint NOT NULL DEFAULT 0 COMMENT '0 active, 1 archived',
  `created_at` bigint NOT NULL COMMENT 'Epoch milliseconds',
  `updated_at` bigint NOT NULL COMMENT 'Epoch milliseconds',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_prompts_archived_updated`(`is_archived` ASC, `updated_at` ASC) USING BTREE,
  INDEX `idx_prompts_updated`(`updated_at` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'Prompt metadata' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of prompts
-- ----------------------------
INSERT INTO `prompts` VALUES ('3266c253-41fa-426d-a820-be7a6e90f229', '周报', '', 0, 1782724676322, 1782724676322);
INSERT INTO `prompts` VALUES ('39b289ea-62a5-44a0-84e7-3fc8ddcc9cfe', 'GPT电影感生图skill_巨物大片优化版', '生图', 0, 1782724894239, 1782724906670);
INSERT INTO `prompts` VALUES ('d06bf370-3bad-4163-b9b8-8adac0927386', '日报', '', 0, 1782724728194, 1782724728194);

-- ----------------------------
-- Table structure for tags
-- ----------------------------
DROP TABLE IF EXISTS `tags`;
CREATE TABLE `tags`  (
  `id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'UUID string',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Unique tag name',
  `color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'UI color such as #3B82F6',
  `created_at` bigint NOT NULL COMMENT 'Epoch milliseconds',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_tags_name`(`name` ASC) USING BTREE,
  INDEX `idx_tags_created`(`created_at` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'Prompt tags' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of tags
-- ----------------------------
INSERT INTO `tags` VALUES ('04baac40-d4e0-4824-8c13-702b17f596c9', '日报', '#3B82F6', 1782724542109);
INSERT INTO `tags` VALUES ('78551cd8-1bb8-4476-aab4-1df4a37b8a75', 'skill', '#EC4899', 1782724857598);
INSERT INTO `tags` VALUES ('a2de416d-ce55-4511-b941-6ec60ffa4776', '生图', '#8B5CF6', 1782724901387);
INSERT INTO `tags` VALUES ('ae4ab0f8-3f97-402e-a291-4ee4e8d37b4f', '周报', '#EF4444', 1782724546841);

SET FOREIGN_KEY_CHECKS = 1;
