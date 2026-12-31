import { exitPreview, readPreview, storePreview } from "../auth.js?v=preview-13";

export function renderAccess(locale) {
  const form = document.querySelector("[data-access-form]");
  if (!form) return;
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (storePreview(readPreview() ?? [])) {
      location.assign("/dev/dashboard.html");
    } else {
      document.querySelector("[data-access-status]").textContent = locale.access.error;
    }
  });
}

const collections = ["resources", "notes", "talks", "news"];

export function previewEntries(data, lang) {
  return collections.flatMap(category => data[category].map(item => {
    const field = key => item[key]?.[lang] || item[key]?.en || "";
    return {
      category,
      id: item.id,
      title: field("title"),
      topic: field("type") || field("category"),
      summary: field("description") || field("excerpt") || field("location") || field("summary"),
      date: item.date || "",
      href: category === "resources" ? item.href : `/dev/${category}.html#${item.id}`
    };
  }));
}

export function renderDashboard(data, locale, lang) {
  const root = document.querySelector(".workspace");
  if (!root) return;
  const labels = locale.dashboard;
  const entries = previewEntries(data, lang);
  const filters = root.querySelector(".workspace-filters");
  const input = root.querySelector("[data-preview-search]");
  const results = root.querySelector('[data-render="dashboard-files"]');
  const status = root.querySelector("[data-preview-count]");
  const period = root.querySelector("[data-preview-period]");
  const params = new URLSearchParams(location.search);
  const categories = ["all", ...collections, "saved"];
  let selected = categories.includes(params.get("view")) ? params.get("view") : "all";
  let saved = readPreview();

  if (!saved) return location.replace("/dev/access.html");
  root.querySelector("[data-signout]").addEventListener("click", exitPreview);
  input.placeholder = labels.search;
  input.setAttribute("aria-label", labels.search);
  input.value = history.state?.previewQuery ?? "";

  const inCategory = (item, key) => key === "all" || item.category === key || (key === "saved" && saved.has(item.id));
  const buttons = categories.map(key => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.view = key;
    button.innerHTML = `<span>${labels[key]}</span><strong></strong>`;
    button.addEventListener("click", () => {
      selected = key;
      render();
    });
    filters.append(button);
    return button;
  });

  function render() {
    const url = new URL(location.href);
    const query = input.value.trim().toLocaleLowerCase(lang);
    if (selected === "all") url.searchParams.delete("view");
    else url.searchParams.set("view", selected);
    history.replaceState({ ...history.state, previewQuery: input.value }, "", url);
    const matches = entries.filter(item =>
      [item.title, item.topic, item.summary, item.date].join(" ").toLocaleLowerCase(lang).includes(query)
    );
    for (const button of buttons) {
      const key = button.dataset.view;
      button.setAttribute("aria-pressed", String(key === selected));
      button.querySelector("strong").textContent = matches.filter(item => inCategory(item, key)).length;
    }
    const items = matches.filter(item => inCategory(item, selected));
    status.textContent = `${labels[selected]} · ${items.length} ${labels.count}`;
    const dates = items.map(item => item.date).filter(Boolean).sort();
    period.textContent = dates.length ? `${labels.period}: ${[...new Set([dates[0], dates.at(-1)])].join(" – ")}` : "";
    if (!items.length) {
      const empty = selected === "saved" && !saved.size ? labels.noSaved : labels.empty;
      results.innerHTML = `<div class="workspace-empty"><p>${empty}</p><button class="button button--ghost" type="button" data-reset>${labels.reset}</button></div>`;
      return;
    }
    results.innerHTML = items.map(item => {
      const active = saved.has(item.id);
      const action = active ? labels.remove : labels.save;
      return `
        <article class="workspace-entry">
          <div class="workspace-meta">
            <strong>${item.topic}</strong>
            ${item.date ? `<time datetime="${item.date}">${item.date}</time>` : ""}
          </div>
          <div>
            <h2><a href="${item.href}">${item.title}</a></h2>
            <p>${item.summary}</p>
          </div>
          <button type="button" data-save="${item.id}" aria-pressed="${active}" title="${action}">
            <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="${active ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/></svg>
          </button>
        </article>`;
    }).join("");
    results.querySelectorAll("[data-save]").forEach((button, index) => {
      button.setAttribute("aria-label", `${labels.save}: ${items[index].title}`);
    });
  }

  input.addEventListener("input", render);
  results.addEventListener("click", event => {
    if (event.target.closest("[data-reset]")) {
      input.value = "";
      selected = "all";
      render();
      input.focus();
      return;
    }
    const button = event.target.closest("[data-save]");
    if (!button) return;
    const index = [...results.querySelectorAll("[data-save]")].indexOf(button);
    const next = new Set(saved);
    const id = button.dataset.save;
    if (next.has(id)) next.delete(id);
    else next.add(id);
    if (!storePreview(next)) {
      status.textContent = locale.access.error;
      return;
    }
    saved = next;
    render();
    const remaining = results.querySelectorAll("[data-save]");
    (remaining[Math.min(index, remaining.length - 1)] || results.querySelector("[data-reset]")).focus({ preventScroll: true });
  });

  // 从往返缓存恢复页面时，退出或收藏状态可能已在另一个历史条目中改变。
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    saved = readPreview();
    if (!saved) return location.replace("/dev/access.html");
    render();
  });
  render();
}
