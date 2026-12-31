import { normalize } from "../core/search-text.js";

// 引文使用出版方的原题名，不把站内译题误作正式题名。
export function citation(item) {
  return `${item.authors.en} (${item.date}). ${item.title.en}. ${item.venue.en}, ${item.volume}, ${item.pages}. ${item.link}`;
}

export function filterPublications(items, labels, filters) {
  const terms = normalize(filters.q || "").trim().split(/\s+/);
  const matches = items.filter(item => {
    if (filters.collection && filters.collection !== item.collection) return false;
    if (filters.year && filters.year !== item.date) return false;
    if (filters.kind && filters.kind !== item.kind) return false;
    if (filters.topic && !item.topics.includes(filters.topic)) return false;
    const text = normalize([citation(item), item.title.zh, labels.kinds[item.kind],
      ...item.topics.map(key => labels.topics[key])].join(" "));
    return terms.every(term => text.includes(term));
  });
  return matches.sort((a, b) => {
    if (filters.sort === "title-asc") return a.title.en.localeCompare(b.title.en, "en");
    return filters.sort === "date-asc" ? a.date - b.date : b.date - a.date;
  });
}

export function publicationRows(filtered, labels, lang, interactive = false) {
  return filtered.map(item => `
      <article id="${item.id}" class="publication-row">
        <header><time datetime="${item.date}">${item.date}</time><span>${labels.kinds[item.kind]}</span></header>
        <div>
          <h2 lang="en"><a href="${item.link}">${item.title.en}</a></h2>
          ${lang === "zh" ? `<p>${item.title.zh}</p>` : ""}
          <p class="catalog-authors">${item.authors.en}</p>
          <p><cite>${item.venue.en}</cite> · ${item.volume}, ${item.pages}</p>
          <div class="catalog-topics">${item.topics.map(key => `<span>${labels.topics[key]}</span>`).join("")}</div>
          <div class="catalog-actions">
            <a href="${item.link}">DOI: ${item.doi}</a>
            ${interactive ? `<button type="button" data-copy="${item.id}">${labels.copy}</button>
            <span role="status"></span>` : ""}
          </div>
        </div>
      </article>`).join("");
}

export function renderPublicationsPage(items, labels, lang, icon) {
  const root = document.querySelector('[data-render="publications-page"]');
  if (!root) return;
  const years = [...new Set(items.map(item => item.date))].sort().reverse();
  const select = (name, options) => `
    <label>${labels[name]}
      <select name="${name}" data-publication-${name}>
        ${options.map(([value, text]) => `<option value="${value}">${text}</option>`).join("")}
      </select>
    </label>`;
  root.innerHTML = `
    <form class="catalog-controls" role="search">
      <label class="publications-search publications-search--catalog">
        <span class="sr-only">${labels.search}</span>
        <span class="publications-search__icon" aria-hidden="true">${icon}</span>
        <input type="search" name="q" placeholder="${labels.search}" data-publication-search>
      </label>
      <label class="catalog-collection">
        <input type="checkbox" name="collection" value="fuel-cell-water">
        ${labels.water}
      </label>
      <div class="catalog-filters">
        ${select("kind", [["", labels.all], ...Object.entries(labels.kinds)])}
        ${select("topic", [["", labels.all], ...Object.entries(labels.topics)])}
        ${select("year", [["", labels.all], ...years.map(year => [year, year])])}
        ${select("sort", Object.entries(labels.orders))}
      </div>
      <div class="catalog-status">
        <span data-publication-count role="status"></span>
        <button type="button" data-reset>${labels.reset}</button>
      </div>
    </form>
    <div data-publication-list></div>`;

  const form = root.querySelector("form");
  const list = root.querySelector("[data-publication-list]");
  const count = root.querySelector("[data-publication-count]");
  const params = new URLSearchParams(location.search);
  for (const control of form.elements) {
    const value = params.get(control.name);
    if (!value) continue;
    if (control.type === "checkbox") control.checked = value === control.value;
    else if (!control.options || [...control.options].some(o => o.value === value)) control.value = value;
  }

  function render(sync = true) {
    const filters = Object.fromEntries(new FormData(form));
    const filtered = filterPublications(items, labels, filters);
    if (sync) {
      const url = new URL(location.href);
      url.hash = "";
      for (const key of ["q", "year", "kind", "topic", "collection", "sort"]) {
        if (filters[key] && !(key === "sort" && filters[key] === "date-desc")) url.searchParams.set(key, filters[key]);
        else url.searchParams.delete(key);
      }
      history.replaceState(history.state, "", url);
    }
    count.textContent = `${labels.results} · ${filtered.length} / ${items.length}`;
    list.innerHTML = publicationRows(filtered, labels, lang, true) || `<p class="catalog-empty">${labels.empty}</p>`;
  }
  form.addEventListener("input", () => render());
  form.addEventListener("submit", event => event.preventDefault());
  form.querySelector("[data-reset]").addEventListener("click", () => {
    form.reset();
    render();
    form.elements.q.focus();
  });
  list.addEventListener("click", async event => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    const text = citation(items.find(item => item.id === button.dataset.copy));
    const status = button.nextElementSibling;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = labels.copied;
    } catch {
      status.textContent = text;
      const selection = window.getSelection();
      selection.selectAllChildren(status);
    }
  });
  render(false);
}
