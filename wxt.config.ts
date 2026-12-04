import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: "src",
  outDir: "dist",
  modules: ["@wxt-dev/module-react", "@wxt-dev/i18n/module"],
  manifest: {
    name: "__MSG_ext_name__",
    description: "__MSG_ext_description__",
    // Only permission we need: `@wxt-dev/storage` reads/writes `chrome.storage`.
    // Content-script `matches` carry their own injection permission, so no
    // `host_permissions` and no broad `<all_urls>`.
    permissions: ["storage"],
    // `@wxt-dev/i18n` reads messages from `src/locales/<lang>.json` and emits
    // `_locales/<lang>/messages.json` at build time. `default_locale` is
    // required by Chrome once `_locales/` exists and acts as the fallback.
    default_locale: "en",
    // No `default_popup`: clicking the toolbar icon opens the options page
    // (see src/entrypoints/background/index.ts). Icons are auto-discovered from
    // `public/icon-<size>.png`.
    action: {
      default_icon: {
        "16": "icon-16.png",
        "32": "icon-32.png",
        "48": "icon-48.png",
        "128": "icon-128.png",
      },
    },
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});
