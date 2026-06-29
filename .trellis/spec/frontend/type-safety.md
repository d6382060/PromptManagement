# 类型安全

> 本项目 TypeScript 类型安全规则。

---

## 概览

项目使用严格 TypeScript，并启用了 `noUnusedLocals`、`noUnusedParameters`、
`erasableSyntaxOnly`、`verbatimModuleSyntax` 和 React JSX。共享领域类型放在
`src/types/`；组件专属 props 放在组件文件内。

只导入类型时必须使用 `import type`。

真实示例：

- 领域模型：`src/types/prompt.ts`、`src/types/version.ts`
- 静态模型注册表：`src/types/models.ts`
- API 响应边界：`src/api/client.ts`
- 数据访问门面：`src/db/index.ts`
- 组件 props：`src/components/prompts/PromptCard.tsx`

---

## 类型组织

共享领域模型和 mutation 输入类型放在 `src/types/`：

- `Prompt`、`CreatePromptInput`、`UpdatePromptInput`
- `PromptVersion`、`CreateVersionInput`
- `ModelVariant`、`CreateVariantInput`、`UpdateVariantInput`
- `Tag`、`CreateTagInput`、`UpdateTagInput`
- `ModelInfo`、`MODEL_REGISTRY`

共享类型从 `src/types/index.ts` 导出。

组件专属 props 放在组件文件内：

```ts
interface TagSelectorProps {
  tags: Tag[];
  selectedIds: string[];
  onToggle: (tagId: string) => void;
  compact?: boolean;
}
```

后端响应结构在 `src/api/client.ts` 解包，领域数据访问函数放在 `src/db/index.ts`。

---

## 输入和更新类型

创建/更新流程使用明确的输入接口，不要把完整数据库行直接传来传去。现有示例：

- `CreatePromptInput`
- `UpdatePromptInput`
- `CreateVersionInput`
- `CreateVariantInput`

在 db 边界使用 `Omit` 和 `Pick` 描述生成字段和允许更新字段：

```ts
export async function createPrompt(
  prompt: Omit<Prompt, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {}

export async function updatePrompt(
  id: string,
  updates: Partial<Pick<Prompt, 'title' | 'description' | 'isArchived'>>
): Promise<void> {}
```

---

## Nullability 和可选值

可选输入和查询缺失结果使用 `undefined`。`src/db/` 中的 detail getter 将后端 404
转换为 `Promise<T | undefined>`，组件必须处理 missing data：return、跳转或展示
loading/empty 状态。

局部 UI 状态如果初始为空、之后保存对象，使用 `null` 表达明确空值，例如
`PromptVersion | null`。

路由参数要显式标注 `useParams` 类型，并在加载前 guard：

```ts
const { promptId } = useParams<{ promptId: string }>();
if (!promptId) return;
```

---

## 运行时校验

项目目前没有运行时校验库。通过简单边界检查完成校验：

- 保存前 trim 必填文本输入。
- 缺少必要 route params 或 ID 时 early return。
- detail 页面渲染前检查 db 查询结果。
- 多表不变量通过数据库 transaction 保证。

只有当应用开始导入外部或不可信结构化数据，并且简单 JSON/Markdown 导出流程不够用时，
才考虑引入校验库。

---

## 禁止模式

- 不要用 `any` 绕过类型错误；应建模真实领域形状。
- 不要滥用宽泛类型断言。除非浏览器 API 迫使，否则优先使用 guard 和明确返回类型。
- 不要新增 TypeScript `enum`；项目启用了 `erasableSyntaxOnly`。使用字符串字面量、
  `as const` 对象或数组。
- 只使用类型时不要按值导入，必须 `import type`。
- 不要把数据库 ID 或时间戳扩成 `string | number`；当前契约是字符串 ID 和数字时间戳。
