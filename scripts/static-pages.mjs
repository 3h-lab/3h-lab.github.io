import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { languageScript } from "./first-screen.mjs";
import { briefMarkup, aboutMarkup, transferMarkup } from "../assets/js/pages/briefs.js";
import { renderFounderProfileMarkup } from "../assets/js/pages/profile.js";
import { researchPath, timelineMarkup } from "../assets/js/pages/research-path.js";
import { historyRows } from "../assets/js/pages/history-records.js";
import { filterPublications, publicationRows } from "../assets/js/pages/publications.js";
import { goals } from "../assets/js/pages/goals.js";
import { goalMarkup } from "../assets/js/pages/sdg.js";
import { readingMarkup, trackIndex } from "../assets/js/pages/reading.js";

const path = file => new URL("../" + file, import.meta.url);
const read = file => readFileSync(path(file), "utf8");
const json = file => JSON.parse(read(file));
const locale = json("locales/en.json");
const context = json("locales/sdg/en.json");
const translations = ["zh", "fr", "de"].map(lang => [lang, json("locales/" + lang + ".json").sdg]);
const origin = "https://" + read("CNAME").trim();
const excluded = new Set(["access", "dashboard", "404", "search"]);
const collections = new Set(["tracks", "notes", "talks", "experiments", "library", "news"]);
export const files = ["", "sdg/"].flatMap(dir => readdirSync(path(dir))
  .filter(name => name.endsWith(".html")).map(name => dir + name)).sort();
export const canonical = file => origin + "/" + (file === "index.html" ? "" : file);
export const publicFiles = files.filter(file => !excluded.has(file.slice(0, -5)));

export function sitemap() {
  const links = publicFiles.map(file => canonical(file)).sort();
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${links.map(url => "  <url><loc>" + url + "</loc></url>").join("\n")}
</urlset>\n`;
}

// 仅更新明确标记的内容区，不改动手工编排的章节。
function fill(html, name, markup) {
  const attr = 'data-render="' + name + '"';
  const start = html.indexOf(attr);
  if (start < 0) throw Error("找不到 " + attr);
  const position = html.indexOf(">", start) + 1;
  const marker = "<!-- /" + name + " -->";
  const end = html.indexOf(marker, position);
  const rest = html.slice(end < 0 ? position : end + marker.length);
  if (!rest.startsWith("</")) throw Error("内容区有未标记内容：" + name);
  return html.slice(0, position) + markup.replace(/^ +$/gm, "") + marker + rest;
}

function metadata(html, file) {
  const url = canonical(file);
  const title = html.match(/<title>(.+?)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
  const site = origin + "/";
  const type = file === "index.html" ? "WebSite" : file === "about.html" ? "AboutPage"
    : collections.has(file.slice(0, -5)) || file === "publications.html" ? "CollectionPage" : "WebPage";
  const schema = {
    "@context": "https://schema.org", "@type": type, url, name: type === "WebSite" ? "3H Lab" : title,
    description, inLanguage: type === "WebSite" ? ["zh", "en", "fr", "de"] : "en",
    ...(type === "WebSite" ? {} : { isPartOf: { "@type": "WebSite", name: "3H Lab", url: site } })
  };
  return html.replace(/    <link rel="canonical"[^\n]*[\s\S]*?(?=    <link rel="stylesheet")/, `    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="3H Lab" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
`);
}

function historyContent(html) {
  const { history } = locale;
  const data = {
    publications: json("data/public/publications.json"),
    heritageLibrary: json("data/public/heritage-library.json")
  };
  const { libraryRows, honorRows } = historyRows(data, history, "en");
  const rows = ([records, markup]) => records.map(markup).join("");
  html = fill(html, "history-founder-profile", renderFounderProfileMarkup(history.profile));
  html = fill(html, "research-timeline", timelineMarkup(history.founder));
  html = fill(html, "history-library", rows(libraryRows));
  html = fill(html, "transfer-cases", transferMarkup(history.cases));
  return fill(html, "history-honors", '<div class="record-list">' + rows(honorRows) + "</div>");
}

function teamSummary() {
  const copy = json("locales/team/en.json");
  const models = ["china", "rome", "greece", "egypt"].map(key =>
    `<article class="reading-entry" id="team-tab-${key}">
      <header><strong>${copy[key]}</strong></header>
      <div><h3>${copy[key + "Title"]}</h3><p>${copy[key + "Body"]}</p></div>
    </article>`).join("");
  return `<h2>${locale.team.modelsTitle}</h2><p>${locale.team.modelsSummary}</p>
    <p>${locale.team.simulation}</p><div class="reading-list">${models}</div>`;
}

function homeContent(html) {
  const { home } = locale;
  html = fill(html, "focus-pillars", home.focus.items.map(item =>
    `<a class="research-link" href="/${item.route}.html">${item.title}: ${item.text}</a>`).join(""));
  html = fill(html, "spotlight", home.spotlight.items.map(item =>
    `<details><summary>${item.title}</summary><p>${item.detail}</p></details>`).join(""));
  html = fill(html, "goal-index", goals.map(goal =>
    `<a class="research-link" href="${goal.href}">SDG ${goal.id} · ${goal.en}</a>`).join(""));
  html = fill(html, "latest-home-news", json("data/public/news.json").slice(0, 3).map(item =>
    `<a class="research-link" href="/news.html#${item.id}">${item.title.en}</a>`).join(""));
  const { stats, studyCities, eventsCities } = home.collaboration;
  html = fill(html, "collaboration", stats.map(item =>
    `<a class="collaboration-cell" href="${item.href}"><strong>${item.value} ${item.label}</strong>${item.text}</a>`).join(""));
  html = html.replace(/(<p data-city-names aria-live="polite">)[^<]*/, (_, tag) => tag + studyCities + " · " + eventsCities);
  return fill(html, "pathway", researchPath(locale.history.founder).map(item =>
    `<li><a href="/history.html#path-${item.key}"><span>${item.years}</span><strong>${item.title}</strong></a></li>`).join(""));
}

function staticText(html) {
  return html.replace(/(data-i18n="([^"]+)"[^>]*>)[^<]*/g, (_, tag, key) => {
    const value = key.split(".").reduce((o, k) => o[k], locale);
    return tag + value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  });
}

export function staticPage(file) {
  let html = read(file);
  const key = file.slice(0, -5);
  if (excluded.has(key)) return html;
  if (key === "history") html = historyContent(staticText(html));
  if (key === "index") html = homeContent(staticText(html));
  if (key === "about") html = fill(html, "about-sections", aboutMarkup(locale));
  if (key === "team") html = fill(html, "team-page", teamSummary());
  if (key === "hedge" || key === "horizon") {
    html = fill(html, key + "-sections", briefMarkup(key, locale));
  }
  if (key === "publications") {
    const items = filterPublications(json("data/public/publications.json"), locale.publications, {});
    html = fill(html, "publications-page", publicationRows(items, locale.publications, "en"));
  }
  if (file.startsWith("sdg/")) {
    const number = Number(key.slice(4));
    const copy = Object.fromEntries(translations.map(([lang, ui]) => [
      lang, [goals[number - 1][lang], ui.questions[number].question]
    ]));
    const markup = goalMarkup(number, locale, "en", goals, context);
    html = fill(html, "sdg-post", markup.replace("</section>", "</section>" +
      languageScript(copy, ".sdg-post__title, .sdg-post__subtitle")));
  } else if (collections.has(key)) {
    const entries = json("data/public/" + (key === "library" ? "resources" : key) + ".json");
    if (key === "tracks") {
      const copy = Object.fromEntries(translations.map(([lang]) => [lang, entries.map(item => item.title[lang])]));
      html = fill(html, "track-map", trackIndex(entries, "en") + languageScript(copy, ".reading-index a"));
    }
    if (key === "news") entries.sort((a, b) => b.date.localeCompare(a.date));
    const list = readingMarkup(entries, "en", locale[key]);
    html = fill(html, key + "-page", key === "news" ? '<div class="reading-list">' + list + '</div>' : list);
  }
  const fallback = `<noscript><nav class="container reading-index" aria-label="Research navigation">
        <a href="/">3H Lab</a><a href="/tracks.html">Research tracks</a><a href="/library.html">Research library</a><a href="/sdg/1.html#goal-index">SDG index</a>
      </nav></noscript>`;
  html = html.replace(/(?:<noscript><nav class="container reading-index"[\s\S]*?<\/noscript>\s*)?<footer data-site-footer>/, fallback + "\n      <footer data-site-footer>");
  return metadata(html, file);
}

if (process.argv.includes("--write")) {
  for (const file of publicFiles) writeFileSync(path(file), staticPage(file));
  writeFileSync(path("sitemap.xml"), sitemap());
}
