export function renderHomePage({
  locale,
  currentLang,
  data,
  orgLogos,
  renderHeroCarousel,
  renderFocus,
  renderHomeSpotlight,
  renderPathway,
  renderCollaboration,
  initDeferredHomeCollaboration,
  renderHomeNews
}) {
  renderHeroCarousel(locale, currentLang);
  renderFocus(locale);
  renderHomeSpotlight(locale);
  renderPathway(locale);
  renderCollaboration(locale);
  initDeferredHomeCollaboration(orgLogos);
  renderHomeNews('[data-render="latest-home-news"]', data.news, currentLang, 3);
}
