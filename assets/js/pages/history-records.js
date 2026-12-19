// 按年份和来源区分奖学金、会议奖项与研究亮点，避免将展示误列为获奖。
const distinctions = [
  [2023, "study", "Santander · Cambridge Judge Business School"],
  [2021, "research", "Paul Scherrer Institut", "https://www.psi.ch/en/lec/scientific-highlights/temperature-dependent-water-transport-mechanism"],
  [2019, "study", "Intel · Udacity"],
  [2019, "research", "Journal of The Electrochemical Society"],
  [2019, "award", "The Electrochemical Society · Washington, DC"],
  [2018, "award", "ModVal · Aarau"],
  [2015, "study", "Erasmus · European Union"],
  [2012, "award", "Challenge Cup · Beijing"],
  [2012, "study", "Beijing Jiaotong University"]
];

function filterRecords(container, labels, records, markup) {
  const toolbar = container.querySelector(".library-filterbar");
  const list = container.querySelector(".record-list");
  list.setAttribute("aria-live", "polite");
  toolbar.innerHTML = Object.entries(labels).map(([key, title]) =>
    `<button type="button" class="button button--ghost" data-lib-filter="${key}">${title}</button>`
  ).join("");
  const select = key => {
    for (const button of toolbar.children) {
      const active = button.dataset.libFilter === key;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("is-filter-active", active);
    }
    list.innerHTML = records.filter(record => key === "all" || record.kind === key).map(markup).join("");
  };
  const parameter = container.id === "history-library" ? "records" : "honors";
  const url = new URL(location.href);
  const target = records.find(item => item.id && "#" + item.id === url.hash);
  const initial = url.searchParams.get(parameter);
  select(target?.kind || (Object.hasOwn(labels, initial) ? initial : "all"));
  toolbar.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    const key = button.dataset.libFilter;
    const next = new URL(location.href);
    if (key === "all") next.searchParams.delete(parameter);
    else next.searchParams.set(parameter, key);
    if (records.some(item => item.id && "#" + item.id === next.hash)) next.hash = container.id;
    history.replaceState(history.state, "", next);
    select(key);
  };
}

export function renderHistoryRecords(data, copy, lang) {
  const library = document.querySelector("#history-library");
  const honors = document.querySelector('[data-render="history-honors"]');
  if (!library || !honors) return;
  const { libraryRows, honorRows } = historyRows(data, copy, lang);
  filterRecords(library, copy.library.filters, ...libraryRows);
  honors.innerHTML = '<div class="library-filterbar"></div><div class="record-list"></div>';
  filterRecords(honors, copy.honors.filters, ...honorRows);
}

export function historyRows(data, copy, lang) {
  const { filters } = copy.library;
  const papers = data.publications.filter(item => item.collection === "fuel-cell-water")
    .map(item => ({ ...item, kind: "publication", meta: item.date + " · " + item.venue.en }));
  const patents = data.heritageLibrary.map(item => ({ ...item, kind: "patent", meta: item.id }));
  const libraryRows = [[...papers, ...patents], item => `
    <article class="record-row" id="${item.id}">
      <span>${filters[item.kind]}</span>
      <h3><a href="${item.kind === "patent" && lang === "zh" ? item.link.replace(/\/en$/, "/zh") : item.link}">${item.title[lang] || item.title.en}</a></h3>
      <small>${item.meta}</small>
    </article>`];
  const entries = distinctions.map(([year, kind, issuer, url], index) => ({
    year, kind, issuer, url, title: copy.honors.entries[index]
  }));
  const honorRows = [entries, item => `
    <article class="record-row">
      <time>${item.year}</time>
      <h3>${item.url ? `<a href="${item.url}">${item.title}</a>` : item.title}</h3>
      <small>${item.issuer}</small>
    </article>`];
  return { libraryRows, honorRows };
}
