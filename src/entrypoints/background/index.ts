/**
 * Background service worker.
 *
 * Keeps the dev-only reload command, and routes toolbar clicks straight to the
 * options page. Because `action` has no `default_popup` (see wxt.config.ts),
 * clicking the icon fires `action.onClicked`.
 */
export default defineBackground(() => {
  console.log("[refined] background ready");

  browser.action.onClicked.addListener(() => {
    browser.runtime.openOptionsPage();
  });
});
