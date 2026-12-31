export function renderSdgPost(locale, lang, goals, context) {
  const target = document.querySelector('[data-render="sdg-post"]');
  const number = Number(document.body.dataset.sdgId);
  target.innerHTML = goalMarkup(number, locale, lang, goals, context);
}

export function goalMarkup(number, locale, lang, goals, context) {
  const item = goals[number - 1];
  const ui = locale.sdg;
  const { question, metric, method } = ui.questions[number];
  const related = goals[item.related - 1];
  const detail = context?.entries[number];
  const steps = [[ui.measure, metric], [ui.limits, method]];
  if (detail) steps.splice(1, 0, [context.scope, detail.scope]);
  return `
    <section class="sdg-post__hero">
      <div class="container sdg-post__hero-copy">
        <div class="sdg-post__goal">
          <span>SDG ${item.id}</span>
          <img class="sdg-post__goal-logo" src="/dev/assets/img/sdg_logo/sdg${number}.png" alt="" width="80" height="80" />
        </div>
        <h1 class="sdg-post__title">${item[lang]}</h1>
        <p class="sdg-post__subtitle">${question}</p>
      </div>
    </section>
    <section class="section section--compact container sdg-research">
      <div class="sdg-post__body">
        <article class="sdg-post__story">
          <h2>${ui.topic}</h2>
          <p class="sdg-post__lead">${ui.note}</p>
          <div class="sdg-post__sections">
            ${steps.map(([label, text], index) => `
              <div class="sdg-post__section-row">
                <span class="sdg-post__section-index" aria-hidden="true">0${index + 1}</span>
                <div><h3>${label}</h3><p>${text}</p></div>
              </div>`).join("")}
          </div>
        </article>
        <aside class="sdg-post__aside">
          ${detail ? `<div>
            <h2>${context.comparison}</h2>
            <strong>${item.indicator}</strong>
            <p>${detail.indicator}</p>
            <a class="reading-source" href="${item.metadata}">${context.definition} (PDF)</a>
          </div>` : ""}
          <a class="reading-source" href="https://sdgs.un.org/goals/goal${number}">${ui.source} · SDG ${number}</a>
          <div class="sdg-related">
            <h2>${context?.next || ui.related}</h2>
            <a class="research-link" href="/dev/${item.pillar}.html">${ui.related} · ${item.pillar.toUpperCase()}</a>
            <a class="research-link" href="${related.href}">SDG ${related.id} · ${ui.questions[item.related].question}</a>
          </div>
        </aside>
      </div>
      <nav id="goal-index" aria-label="${ui.all}">
        <h2>${ui.all}</h2>
        <div class="sdg-index">${goals.map(goal => `
          <a href="${goal.href}" ${goal === item ? 'aria-current="page"' : ""}>
            <span>${goal.id}</span>${goal[lang]}
          </a>`).join("")}</div>
      </nav>
    </section>`;
}
