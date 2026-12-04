# 💫 Refined

Refined delivers thoughtful, per-site browsing tweaks — small quality-of-life
fixes for sites whose defaults make you repeat the same clicks on every visit.

It starts with **Bilibili**: automatically enter widescreen and center the player
on video pages. A unified settings page lists every tweak, grouped by site, each
independently toggleable and synced across your devices.

## Features

- **Bilibili video pages**
  - Auto-widescreen — enters widescreen on open and on SPA navigation, without
    ever turning an already-widescreen player back off.
  - Center player — scrolls the player to the viewport center once, instantly,
    after the layout settles.
- **Unified settings page** — open it from the toolbar icon. Defaults are shown
  as a badge; changes sync via `chrome.storage.sync`.
- **Localized** — English and Simplified Chinese (`zh_CN`), following your
  browser language.
- **Minimal permissions** — only `storage`; injected on Bilibili video pages
  only. No telemetry.

## Tech stack

- [WXT](https://wxt.dev) (Manifest V3, file-based entrypoints)
- React + Tailwind CSS v4 (via `@tailwindcss/vite`)
- `@wxt-dev/i18n` (typed i18n, generates `_locales/`)
- `@wxt-dev/storage` (typed `chrome.storage`, re-exported by WXT)
- `oxlint` + `oxfmt`

## Project layout

```
src/
  entrypoints/
    background/           # toolbar click -> open options page
    bilibili.content/     # thin shell: runSite + SPA re-run
    options/              # React settings page (index.html, main.tsx, App.tsx)
  sites/
    bilibili/             # site module + selectors + features
  lib/                    # types, storage, dom, i18n, site runner
  components/             # Switch, FeatureRow, SiteGroup
  hooks/                  # useSettings
  locales/                # en.json, zh_CN.json
public/                   # icons (auto-discovered into manifest)
```

The **feature registry** (`src/sites/index.ts`) is the single source of truth
shared by the content scripts (what runs) and the options page (what is
configurable). Adding a site is "new module + new thin content shell"; adding a
feature is one declaration that automatically appears in both.

## Getting started

```sh
pnpm install
pnpm dev          # WXT dev mode with HMR / auto-reload
```

Then load the unpacked extension WXT prints the path to
(`.output/chrome-mv3-dev`) via `chrome://extensions` → "Load unpacked".

## Scripts

| Script             | Description                                  |
| ------------------ | -------------------------------------------- |
| `pnpm dev`         | Start WXT dev mode (HMR, auto-reload).       |
| `pnpm build`       | Production build into `.output/chrome-mv3`.  |
| `pnpm zip`         | Production build + zipped for upload.        |
| `pnpm typecheck`   | `wxt prepare` + `tsc --noEmit`.              |
| `pnpm lint`        | Run `oxlint`.                                |
| `pnpm format`      | Run `oxfmt` (write).                         |

## Architecture notes

- **Per-site injection.** Each site is its own content script with narrow
  `matches`, so home/search/other pages get zero injection. Home/search pages
  are never touched.
- **SPA navigation.** WXT dispatches `wxt:locationchange` after patching
  `history.pushState`/`replaceState` and listening to `popstate` — no
  `webNavigation` permission, no manual history patching. The content shell
  re-runs the site module when the new URL still matches a video page.
- **Resilience.** Widescreen-button lookup is multi-strategy (test-id →
  accessible name → class fallback) and centralized in `selectors.ts`. Every
  feature is wrapped in try/catch by the runner, and `waitForElement` never
  throws — a Bilibili redesign degrades silently instead of breaking the page.

## License

[MIT](./LICENSE)
