export function textFor(item, lang, key) {
  return item?.[key]?.[lang] ?? item?.[key]?.en ?? "";
}

export function trackIndex(tracks, currentLang) {
  return tracks.map(track =>
    `<a href="#${track.id}">${textFor(track, currentLang, "title")}</a>`
  ).join("");
}

export function readingMarkup(items, currentLang, labels = {}) {
  return items.map(item => {
    const field = key => textFor(item, currentLang, key);
    const date = item.revised || item.date;
    const showDate = date && (item.revised || item.group);
    const heading = item.order ? String(item.order).padStart(2, "0") + " · " + field("title") : field("category") || field("type");
    return `
      <article class="reading-entry" id="${item.id}">
        <header>
          <strong>${heading}</strong>
          ${date ? `<time datetime="${date}">${item.revised ? labels.revised + " " : ""}${showDate ? new Date(date).toLocaleDateString(currentLang, { dateStyle: "medium", timeZone: "UTC" }) : date}</time>` : ""}
        </header>
        <div>
          <h2>${field(item.order ? "excerpt" : "title")}</h2>
          ${item.order ? "" : `<p>${field("excerpt") || field("location") || field("description") || field("summary")}</p>`}
          ${item.body ? `<p>${field("body")}</p>` : ""}
          ${item.example ? `<dl class="reading-checks">
            <dt>${labels.example}</dt><dd>${field("example")}</dd>
            <dt>${labels.limit}</dt><dd>${field("limit")}</dd>
          </dl>` : ""}
          <div class="reading-links">
            ${item.reference ? `<a class="reading-source" href="${item.reference}">${field("referenceLabel")}</a>` : ""}
            <a class="research-link" href="${item.href}">${field("action") || field("type")}</a>
            ${item.relatedHref ? `<a class="research-link" href="${item.relatedHref}">${field("relatedLabel")}</a>` : ""}
          </div>
        </div>
      </article>`;
  }).join("");
}
