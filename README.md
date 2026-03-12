# yixixiawa - Vue 3 博客前端

这是一个基于 Vue 3 + TypeScript + Vite 的个人博客前端项目，使用 Element Plus 作为 UI 组件库，Alova 作为 HTTP 客户端，并集成了 Markdown 渲染和代码高亮。

## 特性

- Vue 3 + Composition API + TypeScript
- Vite 构建工具（快速热重载）
- Element Plus UI
- Markdown 渲染（markdown-it / marked）与代码高亮（highlight.js）
- 基于 Pinia 的简单状态管理（已在项目中使用）
- 后台管理页（`/backside`）带权限守卫与文章管理对话框

## 系统要求
- Node.js 22+

## 快速开始（Windows / PowerShell）

1. 安装依赖

```powershell
npm install
```

2. 本地开发（热重载）

```powershell
npm run dev
```

3. 类型检查并构建生产包

```powershell
npm run build
```

4. 本地预览构建产物

```powershell
npm run preview
```

## 可用脚本（package.json）

- `dev` - 启动 Vite 开发服务器
- `build` - 先运行 `vue-tsc -b` 做类型检查，然后执行 vite build
- `preview` - 预览构建好的产物
- `lint` - eslint 自动修复
- `format` - 使用 Prettier 格式化 `src/`
- `test:unit` - 运行单元测试（若配置）

## 项目结构（重要目录）

- `src/` - 源码
  - `view/` - 页面与视图组件（包含 `backside` 管理后台页面）
  - `script/` - 网络请求、模型、工具（例如 `alova.ts`、`function`、`Model`）
  - `sass/` - Sass 样式
  - `components.d.ts`, `auto-imports.d.ts` - 项目声明/自动导入

## 重要文件说明

- `src/view/backside/components/articlemanage.vue`
  - 文章新增/编辑对话框与编辑器逻辑。对话框宽度与响应样式在此文件中控制（可修改 `dialogWidth` 的计算或样式中的 `.custom-dialog`）。
- `src/script/alova.ts`
  - Alova 客户端的初始化配置（缓存、baseURL 等）。如果发现编辑/删除后列表不刷新的问题，请检查这里的 GET 缓存相关配置（例如 `cacheFor`）。
- `src/view/second_router/detail.vue` 与 `src/sass/components/detail.sass`
  - 文章详情页的 Markdown 渲染与代码块高亮。项目使用 `markdown-it` + `highlight.js`（Atom One Dark 样式）。
- `src/view/components/BlogHeader.vue`
  - 站点头部及移动端标签折叠面板（移动端标签需要在组件挂载时调用标签接口以加载标签数据）。

## 常见问题与处理（FAQ）

- 代码块渲染效果不好：
  - 详情页使用 `markdown-it` + `highlight.js`。如果高亮样式不生效，请确认已引入高亮样式文件，例如 `highlight.js/styles/atom-one-dark.css`。
  - 在 `detail.vue` 我们使用 `md.options.highlight` 或 `md.renderer` 来插入带 `.hljs` 的 `<pre><code>`，同时在 Sass 中为 `pre`/`code` 提供了样式覆盖（见 `src/sass/components/detail.sass`）。

- 移动端（宽度 < 768px）看不到标签：
  - 移动端标签列表在 `BlogHeader.vue` 中作为折叠面板显示。确保组件在 `onMounted` 时调用了 `GetAllTag()` 并将返回结果填充到 `tags` 状态；如果没有加载标签，请检查网络请求和 API 返回值结构（`src/script/function/tag.ts` 提供 `GetAllTag()`）。

- 编辑对话框宽度（你要固定“对话框”而不是页面内容）:
  - 对话框宽度可通过 `articlemanage.vue` 中的 `dialogWidth` 计算属性或 `.custom-dialog` 的 CSS控制。示例：在 `dialogWidth` 返回固定像素（如 `800px`）会让对话框在桌面端保持固定大小；而 `.manage-page` 的容器宽度（如 `max-width: 1200px`）会固定“内容页”的宽度。

## 开发建议 / 调试技巧

- 如果 `npm run build` 报错，请先运行 `npm install` 确保依赖完整。
- 类型相关报错（`vue-tsc`）常见于缺少类型定义，若使用 `markdown-it` 的类型提示可安装 `@types/markdown-it`：

```powershell
npm install -D @types/markdown-it
```

- 若遇到样式未生效，记得检查 `scoped` 与 `:deep()` 的使用，以及是否有 `!important` 覆盖项。

## 贡献

欢迎提交 issue 或 PR。常见贡献方式：

- 修复 bug 或样式问题
- 优化移动端体验
- 增加单元或端到端测试

在提交 PR 前，请运行：

```powershell
npm run lint
npm run format
npm run test:unit
```