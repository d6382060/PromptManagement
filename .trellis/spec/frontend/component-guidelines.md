# 组件规范

> 本项目 React 组件的编写方式。

---

## 概览

组件使用 TypeScript + React JSX 编写，现有代码统一采用 `React.FC` 声明导出组件。
新增或修改组件时保持这个风格。

大多数 UI 直接在 JSX 中使用 Tailwind utility class 组合。图标使用
`lucide-react`。用户可见文案以中文为主，复用或多处出现的文案应放在
`src/i18n/zh.ts`。

真实示例：

- `src/components/prompts/PromptCard.tsx`
- `src/components/prompts/PromptForm.tsx`
- `src/components/common/ConfirmDialog.tsx`
- `src/components/versions/VersionDetail.tsx`

---

## 组件结构

除非局部文件已有明显不同风格，否则按以下顺序组织：

1. React、router、icon、第三方库导入。
2. 本地组件、hook、db、i18n 导入。
3. 从 `src/types` 进行 `type` 导入。
4. 局部定义 `interface <ComponentName>Props`。
5. 使用 `export const ComponentName: React.FC<Props> = (...) => { ... }`。
6. 对 loading、empty、missing data 做 early return。
7. JSX 中只在有助于理解结构时添加短注释。

示例：

```tsx
interface PromptCardProps {
  prompt: Prompt;
  tags: Tag[];
  versionCount: number;
  variantCount: number;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  prompt,
  tags,
  versionCount,
  variantCount,
}) => {
  const navigate = useNavigate();

  return <div onClick={() => navigate(`/prompts/${prompt.id}`)} />;
};
```

---

## Props 约定

Props 在组件文件内用局部 `interface` 定义。领域类型用 `import type` 导入，例如
`Prompt`、`Tag`、`PromptVersion`。

组件变体优先使用可选 props，不要为轻微差异复制一套组件。例如 `TagSelector`
使用 `compact?: boolean`。

事件 props 应表达领域动作，例如 `onToggle`、`onChange`、`onConfirm`。回调参数
保持窄类型，例如 `(tagId: string) => void`。

---

## 样式模式

样式直接写在 `className` 中。当前视觉风格是紧凑的工具型应用界面，以白色、灰色
和蓝色主操作为主：

- 页面容器常用 `p-6`。
- 卡片常用 `border border-gray-200 rounded-lg p-4`。
- 按钮常用 `text-sm`、`rounded-md` 或 `rounded-lg`、以及 transition class。
- 主操作使用 `bg-blue-600 hover:bg-blue-700 text-white`。
- 危险确认在 `ConfirmDialog` 中使用红色。
- loading 和空状态使用共享组件。

全局 CSS 只用于 Tailwind 引入、第三方样式覆盖、滚动条、Markdown 渲染，以及
`line-clamp-1` 这类小型共享 utility。

---

## 数据和副作用

组件可以用 `useState` 保存局部 UI 状态，但数据加载和领域变更优先通过
`usePrompts`、`useTags`、`useVersions`、`useVariants` 等自定义 hooks。

如果组件确实需要为了渲染加载辅助数据，用 `useEffect` 包一个命名清晰的内部 async
函数，参考 `PromptList` 和 `PromptForm`。

创建、更新、删除、复制等用户动作后，用 `react-hot-toast` 给反馈。loading 和
no-data 分支使用 `LoadingSpinner`、`EmptyState`。

---

## 可访问性

动作控件必须使用真实 `<button>`。导航可以沿用现有的 link 或可点击卡片模式，但新增
纯图标按钮时要有可见文本或 `title`。

表单字段应有清晰 label。必填项沿用现有红色星号标记。

不要把关键动作设计成只能 hover 才能发现；popup 和 side panel 都是紧凑界面，关键
控件应保持可见。

---

## 常见错误

- 不要在多个组件里硬编码重复文案；可复用文案放进 `src/i18n/zh.ts`。
- 不要绕过 Markdown、确认框、loading、empty 等共享组件。
- 不要在已有领域目录能承载时，为单个组件新建功能目录。
- 不要把 Chrome 扩展 API 调用混入普通业务组件；这类逻辑属于 `popup/`、
  `sidepanel/` 或 `background/`。
