export default defineBackground(() => {
  console.log("[refined] background ready");

  browser.action.onClicked.addListener(() => {
    browser.runtime.openOptionsPage();
  });
});
