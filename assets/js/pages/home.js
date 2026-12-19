const cases = [
  { image: "tomcat-2019.webp", href: "/history.html#history-tech" },
  { image: "pefc-water.jpg", href: "/publications.html?collection=fuel-cell-water" },
  { image: "yuqiao-model.jpg", href: "/history.html#transfer-water" }
];

function renderCases(copy) {
  const root = document.querySelector('[data-render="hero-carousel"]');
  if (!root) return;
  const previous = root.querySelector("[data-hero-prev]");
  const next = root.querySelector("[data-hero-next]");
  const picture = root.querySelector("img");
  const firstSources = picture.srcset;
  const caption = root.querySelector("figcaption");
  let index = 0;
  function show(position) {
    index = (position + cases.length) % cases.length;
    const item = copy.slides[index];
    if (index === 0) picture.srcset = firstSources;
    picture.src = "/assets/img/" + cases[index].image;
    if (index !== 0) picture.removeAttribute("srcset");
    picture.alt = item.alt;
    const linkImage = picture.closest("[data-figure]");
    linkImage.href = picture.src;
    linkImage.dataset.figure = ["setup", "imaging", "water"][index];
    caption.querySelector("span").textContent = item.source;
    caption.querySelector("h2").textContent = item.title;
    caption.querySelector("p").textContent = item.question;
    const link = caption.querySelector("a");
    link.href = cases[index].href;
    link.textContent = item.action;
    root.querySelector("[data-case-number]").textContent = `0${index + 1} / 0${cases.length}`;
  }
  previous.setAttribute("aria-label", copy.previous);
  next.setAttribute("aria-label", copy.next);
  previous.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  show(0);
}

function renderGoalIndex(goals, locale, lang) {
  const root = document.querySelector('[data-render="goal-index"]');
  if (!root) return;
  const ui = locale.sdg;
  const rows = goals.map(goal => {
    const { question, metric, method } = ui.questions[Number(goal.id)];
    return `
      <details name="home-goal">
        <summary><span>${goal.id}</span>${goal[lang]}</summary>
        <div>
          <h3>${question}</h3>
          <p><strong>${ui.measure}</strong> · ${metric}</p>
          <p><strong>${ui.limits}</strong> · ${method}</p>
          <a class="research-link" href="${goal.href}">SDG ${goal.id} · ${goal[lang]}</a>
        </div>
      </details>`;
  });
  const middle = Math.ceil(rows.length / 2);
  root.innerHTML = [rows.slice(0, middle), rows.slice(middle)]
    .map(column => `<div>${column.join("")}</div>`).join("");
}

export function renderHomePage({
  locale,
  currentLang,
  data,
  goals,
  renderFocus,
  renderHomeSpotlight,
  renderPathway,
  renderCollaboration,
  initDeferredHomeCollaboration,
  renderHomeNews
}) {
  renderCases(locale.home.hero);
  renderGoalIndex(goals, locale, currentLang);
  renderFocus(locale);
  renderHomeSpotlight(locale);
  renderPathway(locale);
  renderCollaboration(locale);
  initDeferredHomeCollaboration(locale.home.collaboration);
  renderHomeNews('[data-render="latest-home-news"]', data.news, currentLang, 3);
}
