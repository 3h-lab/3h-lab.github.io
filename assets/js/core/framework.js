export function renderSiteFrame({
  locale,
  currentLang,
  data,
  renderHeader,
  renderFooter,
  initFooterScene,
  applyLocaleToDom
}) {
  renderHeader(locale, currentLang, data);
  renderFooter(locale);
  initFooterScene();
  applyLocaleToDom(locale);
}
