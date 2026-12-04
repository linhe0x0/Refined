# [Spec] Refined MVP — Bilibili 优化（自动宽屏 + 播放器居中）与统一设置页

> 通过设计 grilling 达成的共享理解。架构按"发布标准"铺设，但本里程碑只交付自用 MVP：Bilibili 两个 feature + 一个统一设置页。

## Problem Statement

各类网站的开箱默认体验常常不佳，用户被迫在每个页面重复做同样的手动微调。最典型的例子是 Bilibili：打开任意视频，播放器默认**不是宽屏**、也**不在视口正中**，于是每看一个视频都要手动点一次"宽屏"按钮、再滚动定位一次。这种"每页重复劳动"在多个网站上反复出现，而且没有任何统一入口去开关一组精心整理的、按站点划分的体验优化项。

## Solution

一个基于 **WXT / Manifest V3** 的 Chrome 扩展，按站点施加一组精心整理的浏览体验优化。本里程碑：

- **Bilibili 视频页**：自动开启宽屏 + 自动把播放器滚动到视口正中。
- **统一设置页**：集中列出所有 feature，用户可逐个开关，跨设备同步。

架构从一开始就按发布标准铺好（最小权限、zh+en 国际化、静默降级、零遥测），使得日后上架 Chrome Web Store 是"配置步骤"而非"重写"。

## User Stories

1. 作为 Bilibili 观众，我希望打开视频时自动进入宽屏模式，以便不用每次都手动点"宽屏"按钮。
2. 作为 Bilibili 观众，我希望在我已手动开启宽屏时扩展不要再次点按，以便不会被误关。
3. 作为 Bilibili 观众，我希望从当前视频点进"下一个/相关视频"（不刷新页面）时宽屏依然自动开启，以便 SPA 导航不会让功能失效。
4. 作为 Bilibili 观众，我希望在 Bilibili 改版播放器 UI 时扩展只是静默不工作，而非报错或搞坏页面。
5. 作为 Bilibili 观众，我希望视频加载后播放器自动居中到视口正中，以便无需手动滚动就能开始观看。
6. 作为 Bilibili 观众，我希望居中发生在宽屏布局稳定之后，以便播放器在最终位置上居中。
7. 作为 Bilibili 观众，我希望居中是"一次性"的，以便我手动滚走后扩展不会跟我抢滚动控制权。
8. 作为 Bilibili 观众，我希望滚动到中心是瞬时而非平滑的，以便每个视频都来一次平滑滚动不会令人眩晕。
9. 作为 Bilibili 观众，我希望这些优化只作用于真正的视频播放页，以便首页、搜索页等其他 Bilibili 页面不受干扰。
10. 作为用户，我希望扩展不在 Bilibili 移动端站点运行，以便在另一套播放器上不出现意外行为。
11. 作为用户，我希望有一个统一的设置页列出全部可用 feature，以便一处看清扩展能做什么。
12. 作为用户，我希望能逐个开关每个 feature，以便保留喜欢的、关掉不喜欢的。
13. 作为用户，我希望 feature 按站点分组展示，以便快速找到某个站点的全部优化。
14. 作为用户，我希望每个 feature 附带简短说明，以便清楚自己在开关什么。
15. 作为用户，我希望能看到每个 feature 是否默认开启，以便理解开箱即用的行为。
16. 作为用户，我希望设置能在我多台设备间同步，以便不必每台机器都重新配置。
17. 作为用户，我希望设置页在拨动开关时即时反映，以便获得即时反馈。
18. 作为用户，我希望能从工具栏图标一键进入设置，而不必在 chrome://extensions 里翻找。
19. 作为用户，我希望设置页提示"部分改动需刷新目标页面后生效"，以便不被"已打开的标签页怎么没变"困惑。
20. 作为用户，我希望设置页 UI 跟随系统的深/浅色模式，以便与我的环境一致。
21. 作为中文用户，我希望界面是中文，以便使用舒适。
22. 作为英文用户，我希望界面是英文，以便使用舒适。
23. 作为切换系统语言的用户，我希望扩展 UI 能随之本地化。
24. 作为用户，我希望扩展只申请最小权限，以便放心安装。
25. 作为用户，我希望扩展只在我真正要优化的站点上注入代码，以便它不会在每个页面都运行。
26. 作为用户，我希望扩展不收集任何遥测，以便浏览隐私不被上传。
27. 作为用户，我希望扩展不拖慢页面，以便浏览体验保持原生的流畅。
28. 作为扩展作者，我希望新增一个站点遵循固定套路（声明站点模块 + 一个 content-script 薄壳），以便每次不必改核心代码。
29. 作为作者，我希望给某站点加一个 feature 就是一处声明，以便它自动出现在设置页并跑到正确页面上。
30. 作为作者，我希望 feature 定义是 content script 与设置页共享的单一数据源，以便"实际跑什么"和"能配什么"永不漂移。
31. 作为作者，我希望单个 feature 失败被隔离，以便一个 feature 坏掉不连累同页的其他 feature。
32. 作为作者，我希望选择器按站点集中管理，以便站点改版时只改一处。
33. 作为作者，我希望设置 schema 带版本号，以便将来改变结构时能做迁移。
34. 作为作者，我希望 SPA 导航检测是跨站点共享的，以便这个难题只解一次。
35. 作为作者，我希望架构一开始就为 Chrome Web Store 做好准备（权限、i18n、零遥测），以便日后上架不是重写。
36. 作为用户，我希望未来版本新增的 feature 自动出现在设置页，以便不必读 changelog 也能发现。
37. 作为看分集视频（P1→P2）的 Bilibili 观众，我希望切换分集时优化依然生效，以便换 P 后保持优化后的视图。

## Implementation Decisions

- **技术栈**：WXT（MV3、文件式 entrypoints、pnpm）；React（经 `@wxt-dev/module-react` 注册）；Tailwind；`@wxt-dev/storage`（类型化存储）；`@wxt-dev/i18n`（国际化）；oxlint + oxfmt（lint / format）。

- **两个组织单位**：**注入单位 = 站点**（每站一个 content script，窄 matches）；**开关单位 = feature**（每个独立启停）。不用单一 `<all_urls>` 全局注入——为最小权限与商店审核友好。

- **站点模块抽象**：每个站点声明一个模块（id + URL matches + feature 列表）。一个共享 `runSite` 运行器加载站点模块、从存储读取各 feature 的启用态、对每个启用的 feature 调用其 `apply(ctx)`（ctx 提供 settings 访问、DOM 辅助、日志）。决策编码的类型形状（来自设计原型）：
  - `SiteModule = { id: string, matches: string[], features: Feature[] }`
  - `Feature = { id: string /* 形如 "<site>.<feature>"，同时作为存储 key */, titleKey: string, descriptionKey: string, defaultEnabled: boolean, apply(ctx): void | cleanup }`

- **每站一个 content script 薄壳**：声明该站 matches，把站点模块交给共享运行器。新增站点 = 新模块 + 新薄壳。薄壳刻意写得很薄，以便日后可由"扫描注册表自动生成薄壳"替代，而 `sites/*` 与共享 `lib` 一行不改。

- **设置存储**：`chrome.storage.sync`，经 `@wxt-dev/storage` 类型化。平铺 schema，key 即 feature id：`{ _schema: 1, "<site>.<feature>": boolean }`。`_schema` 版本号便于将来迁移。

- **默认策略**：倾向开，但每个 feature 自行声明 `defaultEnabled`。纯体验改善（如宽屏/居中）默认开；任何有副作用 / 改布局的默认关。

- **生命周期 / 生效时机**：feature 在 content script 启动（页面加载）时跑一次，并在 SPA 导航后重跑。设置改动在目标页面**下次加载/导航后生效**（不实时作用于已打开的标签页）；设置页自身即时反映。MVP 下 `Feature.apply` 是 fire-and-forget，**暂不要求 cleanup/撤销**。

- **SPA 导航检测**：共享 helper patch `history.pushState`/`replaceState` 并监听 `popstate`，发出一个 debounce（约 200ms）的导航事件供运行器订阅。**零额外权限**（不用 `webNavigation`）。每个 feature 的 `apply` 必须可安全重跑（如宽屏重跑前先查当前激活态）。

- **Bilibili 作用域**：只匹配 UGC 视频页 URL 形态。番剧 / 课程 / 稍后再看 / 移动端不在 MVP（播放器与布局不同，各自作为后续独立作用域）。

- **Bilibili 自动宽屏**：等待播放器控制条渲染（带超时的轮询），从按钮的激活标记判断当前是否已宽屏，**仅在未激活时点按**（幂等重跑）。控制条迟迟不出现则静默失败。

- **Bilibili 播放器居中**：等播放器元素就位，留一段短的布局稳定延时（兼容并发布局变化，如宽屏正在切换），再 `scrollIntoView({ block: 'center' })`，**瞬时**（非平滑）。每次导航一次性居中，用户手动滚走后绝不回拽。播放器缺失则静默失败。

- **选择器韧性**：宽屏按钮按优先级用多策略定位（稳定的 test-id → 可访问名/label 含"宽屏" → 已知 class 兜底），不赌单一脆性 class。选择器按站点集中，站点改版只改一处。每个 feature 的 `apply` 外层吞错，单个失败不连累兄弟 feature。

- **设置 UI 入口**：仅 options 页（无 popup）。工具栏 `action` 不设 popup，点击即打开 options 页。React + Tailwind 手写组件，跟随系统深/浅色。

- **设置 UI 数据源**：feature 注册表（站点模块）被 content script（取 id / 默认值）与 options 页（渲染列表）**同时 import**——单一数据源，加 feature 自动出现在设置页。

- **设置响应性**：一个 settings hook 订阅 `chrome.storage.onChanged`，拨动开关即写 `storage.sync` 且 UI 即时同步。

- **国际化**：zh + en 从第一天起全走 i18n key（UI 文案、feature 标题/描述、manifest 的 name/description 均为 key，渲染时经 `@wxt-dev/i18n` 解析）。feature 的 title/description 字段存 key 而非字面量。

- **权限（生产）**：仅 `storage`。无 `host_permissions`（content script 的 matches 自带注入权限）。工具链在 dev 下脚手架的额外权限在生产构建中剔除。

- **遥测**：零。

- **工具链**：oxlint（lint）+ oxfmt（format）作为 CLI 脚本；包管理用 pnpm。

## Testing Decisions

- **什么是好测试**：只断言**可观测的外部行为**（DOM 上发生了什么 / 状态变成了什么），绝不测内部函数调用或私有结构。
- **主接缝（理想 = 1 个）**：针对保存的 DOM fixture 做集成测试。把 Bilibili 播放器控制条的快照挂载到 jsdom，用给定设置跑共享运行器 + Bilibili 模块，断言：未激活时宽屏按钮被点按；已激活时不被点按（幂等）；播放器滚到中心；feature 被禁用时什么都不发生；模拟一次 SPA 导航后 feature 重跑。
- **备用接缝（仅当主接缝够不到）**：共享 `lib` 里纯函数的单测——SPA debounce 时序、settings schema 迁移、选择器候选排序。
- **刻意不碰**：对真实 Bilibili 站点的真浏览器 E2E（flake、依赖联网、限流）。
- **既有先例**：无（绿地项目）；本 spec 确立第一个接缝。
- **MVP 立场**：按设计沟通结论，**测试编写延后**；本 spec 仅记录达成一致的接缝形状，确保将来测试落在正确位置。仓库当前无任何测试。

## Out of Scope

- Bilibili 番剧 / 课程 / 稍后再看页面，以及移动端站点。
- Bilibili 以外的任何站点（架构支持，但 MVP 不含第二个站点）。
- 设置改动对已打开标签页的实时生效（需要逐 feature 的 cleanup，延后）。
- 工具栏 popup / 快捷开关面板。
- Chrome Web Store 上架流程（隐私政策、商店素材、提审）——架构已就绪，流程不属 MVP。
- 遥测 / 错误上报 / 分析。
- 第一个里程碑里的自动化测试。
- 平滑滚动选项（MVP 仅瞬时）。
- 按站点总开关（MVP 仅平铺 feature 列表）。

## Further Notes

- 架构刻意设计成"可生长"：每站 content-script 薄壳足够薄，日后可由扫描注册表自动生成，而无需改动站点模块与共享 `lib`。
- 关键权衡（来自 grilling）：选 history-patch 而非 `webNavigation`（最小权限）；选每站注入而非全局 `<all_urls>`（商店审核友好）；选"加载后生效"而非"实时生效"（一次性 DOM 操作无法撤销）；设置页选 React 而非原生（feature 增多后的可维护性）。
- 设计的支点是 **feature 注册表作为单一数据源**（content script 与设置 UI 共享）——加 feature 即自动同时进入"运行"与"可配置"两侧。
