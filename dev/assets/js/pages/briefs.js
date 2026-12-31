const researchPaths = {
  "hedge-hydrogen": "/dev/horizon.html#horizon-future",
  "hedge-market": "/dev/horizon.html#horizon-sustainability",
  "hedge-vc": "/dev/publications.html?collection=fuel-cell-water",
  "hedge-ai": "/dev/team.html",
  "hedge-transfer": "/dev/history.html#history-transfer",
  "horizon-diplomacy": "/dev/sdg/17.html",
  "horizon-thinktank": "/dev/hedge.html#hedge-hydrogen",
  "horizon-sustainability": "/dev/sdg/6.html",
  "horizon-future": "/dev/sdg/7.html"
};

const examplePaths = {
  "hedge-hydrogen": "/dev/experiments.html#hydrogen-intelligence-engine",
  "hedge-market": "/dev/notes.html#note-2",
  "hedge-vc": "/dev/experiments.html#psi-fuel-cell-imaging",
  "hedge-ai": "/dev/horizon.html#horizon-future",
  "hedge-transfer": "/dev/experiments.html#toyota-tech-transfer",
  "horizon-diplomacy": "/dev/sdg/13.html",
  "horizon-thinktank": "/dev/sdg/16.html",
  "horizon-sustainability": "/dev/sdg/13.html",
  "horizon-future": "/dev/tracks.html#clean-energy-systems"
};

export function briefMarkup(page, locale) {
  const { sections, meta, nav, exampleLabel } = locale[page];
  return sections.map((item, index) => `
    <article class="research-brief" id="${item.anchor}">
      <header>
        <p class="research-brief__topic">${String(index + 1).padStart(2, "0")} / ${nav[item.anchor.split("-")[1]]}</p>
        <h2>${item.title}</h2>
      </header>
      <div>
        <p>${item.text}</p>
        <ul>${item.points.map(point => `<li>${point}</li>`).join("")}</ul>
        <details class="brief-example" id="${item.anchor}-example">
          <summary><span>${exampleLabel}</span> ${item.example.title}</summary>
          <p>${item.example.body}</p>
          <a class="research-link" href="${examplePaths[item.anchor]}">${item.example.link}</a>
        </details>
      </div>
      <aside>
        <strong>${meta}</strong>
        <p>${item.detail}</p>
        <a class="research-link" href="${researchPaths[item.anchor]}">${item.next}</a>
      </aside>
      ${item.anchor === "hedge-hydrogen" ? `
        <figure class="energy-diagram">
          <a data-figure="energy" href="/dev/assets/img/research-overview.png">
            <img src="/dev/assets/img/research-overview.png" width="1137" height="783" alt="${locale.hedge.diagram}" loading="lazy" decoding="async">
          </a>
          <figcaption>${locale.hedge.diagram} <a class="research-link" href="/dev/assets/img/research-overview.png">${locale.hedge.diagramLabel}</a></figcaption>
        </figure>` : ""}
    </article>
  `).join("");
}

export function aboutMarkup(locale) {
  return locale.about.sections.map((entry, index) => `
    <article class="reading-entry" id="${["evidence", "application", "team", "contact"][index]}">
      <header><strong>${entry.label}</strong></header>
      <div>
        <h2>${entry.title}</h2>
        <p>${entry.text}</p>
        <a class="research-link" href="${entry.href}">${entry.link}</a>
      </div>
    </article>`).join("");
}

export const transferCases = [
  { key: "water", years: "2015–2016", image: "yuqiao-model.jpg", width: 1053, height: 632 },
  { key: "imaging", years: "2017–2019", image: "pefc-water.jpg", width: 544, height: 327 }
];

export function transferMarkup(locale) {
  const copy = locale.history.cases;
  return transferCases.map(({ key, years, image, width, height }) => {
    const item = copy[key];
    return `
      <article class="transfer-case" id="transfer-${key}">
        <div>
          <strong>${years}</strong>
          <h3>${item.title}</h3>
          <p>${item.text}</p>
          <div class="transfer-case__sources">
            <a class="research-link" href="https://dr.h-xu.com/en-about.html">${copy.source} · EN</a>
            ${key === "imaging" ? `<a class="research-link" href="https://www.sciencedirect.com/science/article/pii/S0378775321000422">${copy.paper}</a>` : ""}
          </div>
        </div>
        <figure>
          <a data-figure="${key}" href="/dev/assets/img/${image}"><img src="/dev/assets/img/${image}" alt="${locale.home.hero.slides[key === "water" ? 2 : 1].alt}" width="${width}" height="${height}" loading="lazy"></a>
          <figcaption>${item.caption}</figcaption>
        </figure>
        <ol>${item.steps.map(step => `<li>${step}</li>`).join("")}</ol>
      </article>`;
  }).join("");
}
