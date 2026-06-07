export function renderHomePage({
  locale,
  currentLang,
  data,
  orgLogos,
  renderHeroCarousel,
  renderSdgPost,
  renderFocus,
  renderHomeSpotlight,
  renderPathway,
  renderCollaboration,
  initDeferredHomeCollaboration,
  renderHomeNews
}) {
  renderHeroCarousel(locale, currentLang);
  renderSdgPost(locale, currentLang);
  renderFocus(locale);
  renderHomeSpotlight(locale);
  renderPathway(locale);
  renderCollaboration(locale);
  initDeferredHomeCollaboration(orgLogos);
  renderHomeNews('[data-render="latest-home-news"]', data.news, currentLang, 3);
}
