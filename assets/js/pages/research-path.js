// 年份与机构在四种语言间共用，标题和说明由语言文件提供。
const stages = [
  { key: "chemistry", years: "2009–2013", logos: ["bjtu2"] },
  { key: "physics", years: "2014–2016", logos: ["tum2", "ur1"] },
  { key: "water", years: "2015", logos: ["enpc"], href: "#transfer-water" },
  { key: "doctorate", years: "2017–2021", logos: ["eth", "psi"], href: "#history-tech" },
  { key: "industry", years: "2017–2019", logos: ["toyota"], href: "#transfer-imaging" },
  { key: "climate", years: "2023", logos: ["unfccc"], href: "/talks.html#talk-2" },
  { key: "hydrogen", years: "2024", logos: ["oies"] },
  { key: "energy", years: "2025", logos: ["unece2"], href: "/news.html#news-2025-10-01-un-3" }
];

export function researchPath(founder) {
  return stages.map(stage => ({ ...stage, ...founder.entries[stage.key] }));
}

export function renderResearchPath(founder) {
  const timeline = document.querySelector('[data-render="research-timeline"]');
  if (!timeline) return;
  timeline.innerHTML = timelineMarkup(founder);
}

export function timelineMarkup(founder) {
  return researchPath(founder).map(({ key, years, logos, href, title, text }) => `
    <li id="path-${key}">
      <strong>${years}</strong>
      <div class="research-timeline__logos">
        ${logos.map(logo => `<img loading="lazy" alt="" src="/assets/img/org_logo/${logo}.${logo === "unece2" ? "jpg" : "png"}">`).join("")}
      </div>
      <div>
        <h3>${href ? `<a class="research-link" href="${href}">${title}</a>` : title}</h3>
        <p>${text}</p>
      </div>
    </li>`).join("");
}
