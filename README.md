# 💫 Refined

Refined delivers thoughtful, per-site browsing tweaks — small quality-of-life
fixes for sites whose defaults make you repeat the same clicks on every visit.

It starts with **Bilibili**: automatically enter widescreen and center the player
on video pages. A unified settings page lists every tweak, grouped by site, each
independently toggleable and synced across your devices.

## Features

- **Auto-widescreen** — Bilibili video pages open in widescreen, including SPA
  navigations.
- **Center player** — the player moves to the viewport center once, after the
  layout settles.
- **Unified settings page** — open it from the toolbar icon. Every tweak,
  grouped by site, independently toggleable, synced across your devices.
- **Localized** — English and Simplified Chinese, following your browser
  language.
- **Minimal permissions** — only `storage`; runs on Bilibili video pages only.
  No telemetry.

## Install

Build from source and load the extension unpacked:

```sh
pnpm install
pnpm build
```

Then open `chrome://extensions`, enable "Developer mode", and "Load unpacked"
from `dist/chrome-mv3`.

## Development

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## License

[MIT](./LICENSE)
