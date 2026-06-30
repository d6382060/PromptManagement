# Hook 规范

> 本项目自定义 hooks 的使用方式。

---

## 概览

自定义 hooks 位于 `src/hooks/`，是 React 组件、Zustand store 和 `src/db/` 数据访问
函数之间的主要编排层。Hooks 向组件暴露领域级操作，并隐藏后端 API 细节。

现有 hooks：

- `usePrompts`
- `useTags`
- `useVersions`
- `useVariants`
- `useDebounce`

新增 hook 后从 `src/hooks/index.ts` 导出。

---

## 自定义 Hook 模式

使用 `export function useDomain(...)`，不要使用匿名 default export。先在 hook 顶部
读取 store state/actions，再用 `useCallback` 定义异步操作。

参考 `usePrompts` 的模式：

```ts
export function usePrompts() {
  const { prompts, setPrompts, setLoading } = usePromptStore();

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const all = await promptDb.getAllPrompts();
      setPrompts(all);
    } finally {
      setLoading(false);
    }
  }, [setPrompts, setLoading]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  return { prompts, loadPrompts };
}
```

返回组件需要的状态和动作。变更函数使用领域命名，例如 `createPromptWithVersion`、
`editPrompt`、`deleteTagById`。

---

## 数据加载

项目没有使用 React Query 或 SWR。数据通过 `src/db/` 函数从后端 API 加载，再手动
同步到 Zustand store。

规则：

- 可复用 loader 用 `useCallback` 包裹。
- dependency array 必须包含引用到的 store actions 和路由参数。
- hook 自己维护 loading 时，用 `try/finally` 复位。
- mutation 后如果 store 需要排序后或派生后的数据，重新从 db 加载。
- 只有视图专属补充数据才在组件内部 effect 加载，例如 `PromptList` 中的 tag/count
  映射。
- 如果 hook 内部已经用 `useEffect` 做初始加载，组件不要再为同一份数据额外
  `useEffect(() => loadX(), [loadX])`，否则 StrictMode 和 store 更新下容易造成重复请求。
- hook 返回的派生数组如果会被组件放进 `useEffect` / `useMemo` 依赖，必须用
  `useMemo` 稳定引用；不要在每次 render 中直接 `filter` 后返回新数组。

---

## 命名约定

- 文件名：`use<Name>.ts`。
- Hook 名：`use<Name>`。
- 加载函数：`load<NamePlural>`。
- 创建函数：`createNew<Name>`，或使用更准确的领域名，例如
  `createPromptWithVersion`。
- 修改/删除函数：`edit<Name>`、`delete<Name>ById`、`remove<Name>ById`。
- 派生 helper：`getLatest`、`getPreviousVersion`、`getTagsWithCount`。

---

## 错误处理

Hooks 通常让错误向调用组件抛出，由组件展示 toast。除非 hook 本身新增明确的
loading/error 状态，否则保持这个边界。

不要在 hook 中静默吞掉 db 错误。mutation 失败时，调用方应能展示失败 toast 并重置
局部 UI 状态。

---

## 常见错误

- 不要在多个组件里直接复制 db mutation 逻辑；应放进 hook 或 `src/db/` 函数。
- 不要遗漏 `useCallback` 或 `useEffect` 依赖；`oxlint` 会检查 React hooks 规则。
- 不要把 route params 存进全局状态；在组件中从 React Router 读取，或作为参数传入
  hook。
- 不要绕过 `src/db/` 直接在 hooks 或组件中散落 `fetch` 调用。
- 不要把 hook 返回的新数组直接作为下游 effect 的触发源。若 effect 内部又会写入
  local state 或 Zustand，会形成“render -> 新数组 -> effect -> setState -> render”的
  请求循环。
