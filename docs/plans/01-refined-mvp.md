# 实现计划 — Refined MVP（Bilibili 优化 + 统一设置页）

- **对应 Spec**：[linhe0x0/Refined#1](https://github.com/linhe0x0/Refined/issues/1)（`ready-for-agent`）
- **目标**：交付自用 MVP——Bilibili 视频页自动宽屏 + 播放器居中，加一个统一设置页。架构按发布标准铺设。
- **工作语言**：中文 + 英文技术标识符。

---

## 0. 预检事实（已核实，写代码时直接用）

| 依赖                                | 版本            | 集成方式                                                                                                     |
| ----------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| `wxt`                               | 0.21.3（已装）  | `srcDir: 'src'`                                                                                              |
| `@wxt-dev/module-react`             | 1.2.2           | `wxt.config.ts` 里 `modules: ['@wxt-dev/module-react']`                                                      |
| `react` / `react-dom`               | latest          | 显式安装（+ `@types/*`）                                                                                     |
| `tailwindcss` + `@tailwindcss/vite` | 4.3.3           | Vite 插件挂到 wxt 的 `vite.plugins`；CSS 里 `@import "tailwindcss"`；**无需** `tailwind.config.js` / postcss |
| `@wxt-dev/storage`                  | 1.2.9           | **WXT 内置**，`import { storage } from 'wxt/storage'`（自动 import）；**不用单独装**                         |
| `@wxt-dev/i18n`                     | 0.2.7           | 显式安装                                                                                                     |
| `oxlint` / `oxfmt`                  | 1.77.0 / 0.62.0 | devDeps，CLI 脚本                                                                                            |

---

## 目标文件布局

```
src/
  entrypoints/
    background/index.ts            # action.onClicked → openOptionsPage
    bilibili.content/index.ts      # 薄壳: main(ctx) 内跑 runSite + 监听 wxt:locationchange 重跑
    options/{index.html, main.tsx, App.tsx, styles.css}
  sites/
    bilibili/index.ts              # bilibiliModule
    bilibili/selectors.ts
    bilibili/features/{auto-widescreen.ts, center-player.ts}
  lib/{types.ts, site.ts, dom.ts, storage.ts, i18n.ts}
  components/{Switch.tsx, FeatureRow.tsx, SiteGroup.tsx}
  hooks/useSettings.ts
  locales/{zh.json, en.json}
wxt.config.ts                      # modules + vite(Tailwind)
oxlintrc.json · .oxfmtrc.json · package.json · README.md
```

---

## Phase 0 — 工具链与项目配置

**步骤**

1. 装依赖：
   - `pnpm add react react-dom @wxt-dev/i18n`
   - `pnpm add -D @wxt-dev/module-react tailwindcss @tailwindcss/vite @types/react @types/react-dom oxlint oxfmt typescript`
2. `wxt.config.ts`：
   - `modules: ['@wxt-dev/module-react']`
   - `vite: { plugins: [tailwindcss()] }`（`import tailwindcss from '@tailwindcss/vite'`）
3. 选项页 CSS（`src/entrypoints/options/styles.css`）首行 `@import "tailwindcss";`，并在 `main.tsx` import。
4. `oxlintrc.json`（启用 react / typescript 插件）、`.oxfmtrc.json`（按 oxfmt 约定）。
5. `package.json` scripts：补 `"lint": "oxlint ."`、`"format": "oxfmt ."`；保留 `dev`/`build`/`zip`。
6. 根 `tsconfig.json` extends `.wxt/tsconfig.json`（`wxt prepare` 生成）。

**Checkpoint**：`pnpm dev` 起 WXT，加载解包扩展，background 正常 log，无报错；`pnpm lint` / `pnpm format` 可跑。

---

## Phase 1 — 共享基础 `src/lib/`

**步骤**

1. `lib/types.ts`——核心类型（决策编码）：
   ```ts
   FeatureContext = { log: (...a:any[])=>void }   // 日志/dev 用，日后可扩展
   Feature = {
     id: string                  // "<site>.<feature>"，同时是存储 key
     titleKey: string            // i18n key
     descriptionKey: string      // i18n key
     defaultEnabled: boolean
     apply(ctx: FeatureContext): void
   }
   SiteModule = { id: string; matches: string[]; features: Feature[] }
   ```
2. `lib/storage.ts`——用内置 `storage`：
   ```ts
   const settings = storage.defineItem("sync:refined:settings", {
     version: 1,
     default: {} as Record<string, boolean>, // 仅存“覆盖”，缺失即取默认
   });
   export async function isEnabled(f: Feature) {
     return (await settings.getValue())[f.id] ?? f.defaultEnabled;
   }
   // options 页用：watch / setValue
   ```
3. `lib/dom.ts`——`waitForElement(predicate | selector, { timeout = 10000 }): Promise<El|undefined>`（`MutationObserver` + 超时，超时 resolve(undefined) 不 reject，便于静默失败）。
4. `lib/i18n.ts`——初始化 `@wxt-dev/i18n`，导出 `t`。
5. `lib/site.ts`——`runSite(mod: SiteModule)`（**纯编排：只读 settings → 过滤 → apply，不碰浏览器 API、不订阅事件**，便于 jsdom 测试）：
   - 读一次 `settings` → 过滤 `isEnabled` 的 feature → 对每个 `apply(ctx)` 套 try/catch（一个挂不连累别的）。
   - 可安全重跑（feature 必须可安全重跑，已在 spec 约定）。**SPA 重跑不在 `runSite` 内做**——由 content script 入口监听 WXT 内置的 `wxt:locationchange` 事件触发（见 Phase 4）。

**Checkpoint**：类型编译通过；`runSite` 是可被 jsdom 集成测试驱动的纯编排（Phase 0 不写测试，但形状要对）。

---

## Phase 2 — 国际化文案 `src/locales/`

**步骤**：建 `zh.json` / `en.json`，覆盖：

- manifest：`ext.name`、`ext.description`
- 选项页 UI：`options.title`、`options.defaultsOn`、`options.defaultsOff`、`options.refreshHint`（“部分改动将在刷新目标页面后生效”）、`options.siteLabel` 等
- feature：`feature.bilibili.autoWidescreen.{title,description}`、`feature.bilibili.centerPlayer.{title,description}`

**Checkpoint**：`t('feature.bilibili.autoWidescreen.title')` 在 zh/en 都能解析。

---

## Phase 3 — Bilibili 站点模块 `src/sites/bilibili/`

**步骤**

1. `selectors.ts`——集中选择器 + 宽屏激活态判定：
   - 宽屏按钮候选（按优先级）：`[data-testid*=widescreen]` → `[aria-label]`/`[title]` 含“宽屏”/“widescreen” → 已知 class 兜底。
   - 播放器容器选择器。
   - `isWidescreenActive(btn): boolean`（看激活 class / `aria-pressed`）。
2. `features/auto-widescreen.ts`——`Feature`：
   - `waitForElement(宽屏按钮候选, {timeout:10000})` → 拿不到就 return（静默）。
   - `isWidescreenActive` 为真 → return（幂等）。
   - 否则 `btn.click()`。
3. `features/center-player.ts`——`Feature`：
   - `waitForElement(播放器容器)` → 拿不到 return。
   - 等 ~300ms 布局稳定（兼容宽屏同时切换的竞态）。
   - `el.scrollIntoView({ block: 'center' })`（瞬时，默认 behavior）。
   - 一次性：不订阅任何后续滚动。
4. `index.ts`——
   ```ts
   export const bilibiliModule: SiteModule = {
     id: "bilibili",
     matches: ["https://www.bilibili.com/video/*"],
     features: [autoWidescreen, centerPlayer],
   };
   ```
   两个 feature 均 `defaultEnabled: true`。

**Checkpoint**：模块导出合法 `SiteModule`；两个 `apply` 互相独立、可重跑、各自吞错。

---

## Phase 4 — Content script 薄壳 `src/entrypoints/bilibili.content/`

**步骤**：`index.ts`——首次注入即跑一次 `runSite`；并用 WXT 内置的 SPA 导航事件 `wxt:locationchange`（取代原本要手写的 history patch）+ `MatchPattern`（由 `bilibiliModule.matches` 派生）过滤出视频页，命中才重跑：

```ts
import { MatchPattern } from 'wxt/utils/match-patterns';
import { bilibiliModule } from '@/sites/bilibili';
import { runSite } from '@/lib/site';

// 每条 match pattern 预编译一次；切走视频页则不重跑
const patterns = bilibiliModule.matches.map((m) => new MatchPattern(m));

export default defineContentScript({
  matches: bilibiliModule.matches,
  main(ctx) {
    runSite(bilibiliModule); // 首次进入即生效
    ctx.addEventListener(window, 'wxt:locationchange', ({ newUrl }) => {
      if (patterns.some((p) => p.includes(newUrl))) runSite(bilibiliModule);
    });
  },
});
```

要点：

- `wxt:locationchange` 由 WXT 自动 patch `history.pushState`/`replaceState` + 监听 `popstate` 后派发，**无需自己 patch**（故原 `lib/spa.ts` 删除）。
- `ctx.addEventListener` 会在 context 失效（脚本卸载 / 新脚本接管）时自动解绑，无需手动 `removeEventListener`。
- `matches` 仍保持窄（仅视频页注入），满足“首页无注入”；`MatchPattern` 只用于 SPA 后判断新 URL 是否仍为视频页。

**Checkpoint（手动，真 Bilibili）**：

- 打开 `bilibili.com/video/BV...` → 自动宽屏 + 播放器居中。
- 点“相关视频”切到下一个（SPA，不刷新）→ 重新生效。
- 已是宽屏时进入 → **不**被关掉。
- 首页/搜索页 → 无任何注入（matches 窄）。

---

## Phase 5 — 设置：存储 + hook

**步骤**：`src/hooks/useSettings.ts`（React）——

- 挂载时 `await settings.getValue()` 拿覆盖表；
- `storage.onChanged`（或 `settings.watch`）订阅 → 实时 setState；
- 暴露 `isEnabled(id)` 与 `toggle(id)`（写 `setValue`，仅写被改的那个 key，保留其余）。

**Checkpoint**：hook 在组件里可读可写、外部改动能同步进来。

---

## Phase 6 — 设置 UI（options 页）`src/entrypoints/options/`

**步骤**

1. `index.html`（挂载点）、`main.tsx`（createRoot + import `styles.css`）、`styles.css`（`@import "tailwindcss";` + 深浅色变量）。
2. 组件：
   - `Switch.tsx`——手写开关，受控。
   - `FeatureRow.tsx`——标题（`t(titleKey)`）+ 灰描述（`t(descriptionKey)`）+ 右上角“默认开/关”角标 + Switch。
   - `SiteGroup.tsx`——站点标题 + 其下 FeatureRow 列表。
   - `App.tsx`——读 feature 注册表（import 全部 site 模块 → 汇总），按 site 分组渲染；顶部 `refreshHint`。
3. 深浅色：用 CSS `@media (prefers-color-scheme: dark)` + Tailwind `dark:`（v4 默认 media 策略即可，无需 class 切换）。

**Checkpoint**：点工具栏图标 → options 页打开；看到 Bilibili 分组下两个 feature；拨开关即写存储；刷新 options 页后状态保留；切换系统深浅色跟随。

---

## Phase 7 — Background `src/entrypoints/background/`

**步骤**：`index.ts`——保留 dev reload 命令；加：

```ts
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
```

（声明 `action`，**不**设 `default_popup`。）

**Checkpoint**：工具栏图标一点直达 options 页。

---

## Phase 8 — Manifest / 权限审计 + 生产构建

**步骤**

1. 审计 `wxt.config.ts` 的 manifest 字段：
   - `permissions`: 仅 `['storage']`（生产）。
   - **不**加 `host_permissions`（content_scripts.matches 自带注入）。
   - `action`: 有图标、无 popup。
   - `options` / `options_ui` 注册 options 页。
   - `name`/`description` 走 i18n（`__MSG_ext_name__` + `_locales`）。
2. dev 下 WXT 脚手架的 `tabs`/`scripting`/host `localhost` 须限定为 dev-only（确认生产构建剔除）。

**Checkpoint**：`pnpm build` 后检查 `.output/chrome-mv3-prod/manifest.json`——`permissions` 只剩 `storage`，content_scripts 仅 bilibili matches，无 `default_popup`，无多余 host。

---

## Phase 9 — 收尾

- `README.md`：做什么、`pnpm dev` / `pnpm build` / `pnpm zip`、加载解包扩展步骤。
- `package.json`：补 `name`/`description`/`author`/`license`（LICENSE 已在）。

---

## 验收标准（Definition of Done）

对应 Spec 的关键 user story：

| 验收点                                                       | 对应 US   | 怎么验                              |
| ------------------------------------------------------------ | --------- | ----------------------------------- |
| 进 Bilibili 视频页自动宽屏                                   | 1         | 手动                                |
| 已宽屏不被误关                                               | 2         | 手动                                |
| SPA 切视频后重新生效                                         | 3, 37     | 手动                                |
| Bilibili 改版时静默不崩                                      | 4         | 暂时靠 try/catch + 多策略选择器保证 |
| 播放器居中（宽屏稳定后、瞬时、一次性）                       | 5,6,7,8   | 手动                                |
| 仅作用于视频页                                               | 9, 25     | matches 窄 + 手动验首页无注入       |
| 设置页：分组、逐项开关、说明、默认角标、跨设备同步、即时反映 | 11–17, 20 | options 页操作                      |
| 工具栏一点进设置                                             | 18        | 手动                                |
| “刷新后生效”提示                                             | 19        | options 页可见                      |
| zh/en 本地化                                                 | 21–23     | 切 locale 验                        |
| 最小权限 + 窄注入                                            | 24, 25    | 生产 manifest 审计                  |
| 零遥测                                                       | 26        | 代码无上报                          |

---

## 风险与缓解

| 风险                                          | 缓解                                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------ |
| Bilibili 选择器改版                           | 多策略候选 + 集中 `selectors.ts` + try/catch 静默                              |
| Tailwind v4 + WXT/Vite 集成                   | 用官方 `@tailwindcss/vite` 插件（已核实 4.3.3），不用 postcss/旧 config        |
| SPA 导航时序 vs 播放器初始化竞态                | WXT 内置 `wxt:locationchange`（已去重）+ feature 内 settle 延时（居中 ~300ms）        |
| `@wxt-dev/storage` / `@wxt-dev/i18n` API 细节 | 实现时以官方文档为准（storage 走 `wxt/storage` 内置、i18n 走 `@wxt-dev/i18n`） |
| auto-import 可见性                            | 必要时显式 import，不依赖隐式                                                  |

---

## 执行顺序（依赖图）

```
Phase 0 (工具链)
   └→ Phase 1 (lib 基础)
        ├→ Phase 2 (locales)        ← feature/ UI 都依赖 key
        └→ Phase 3 (bilibili 模块) ─→ Phase 4 (content 薄壳)
                                   └→ Phase 5 (hook) → Phase 6 (options UI)
        Phase 7 (background) 独立，可并行
        Phase 8 (manifest 审计) 依赖 0/4/6/7 都就位
        Phase 9 (收尾) 最后
```
