/**
 * Bilibili content-script shell.
 *
 * Deliberately thin: it hands the site module to the shared {@link runSite}
 * orchestrator and re-runs it on SPA navigation. Adding a site is "new module +
 * new thin shell"; the shared `lib` and the site modules never change.
 *
 * `matches` is kept narrow (video pages only) so home/search/etc. get zero
 * injection. The `wxt:locationchange` event is dispatched by WXT after it
 * patches history.pushState/replaceState and listens to popstate — no
 * webNavigation permission, no manual history patching. `ctx.addEventListener`
 * auto-unbinds when this script is invalidated/taken over.
 */
import { MatchPattern } from "wxt/utils/match-patterns";
import { bilibiliModule } from "@/sites/bilibili";
import { runSite } from "@/lib/site";

const patterns = bilibiliModule.matches.map((m) => new MatchPattern(m));

export default defineContentScript({
  matches: bilibiliModule.matches,
  main(ctx) {
    runSite(bilibiliModule);

    ctx.addEventListener(window, "wxt:locationchange", ({ newUrl }) => {
      if (patterns.some((p) => p.includes(newUrl))) {
        runSite(bilibiliModule);
      }
    });
  },
});
