export const DATA_SOURCES = {
  mode: "json",
  placeholders: {
    json: {
      tracks: "/data/public/tracks.json",
      experiments: "/data/public/experiments.json",
      notes: "/data/public/notes.json",
      talks: "/data/public/talks.json",
      news: "/data/public/news.json",
      publications: "/data/public/publications.json",
      resources: "/data/public/resources.json",
      dashboard: "/data/public/dashboard-preview.json",
      heritageLibrary: "/data/public/heritage-library.json",
      logos: "/data/public/logos.json"
    },
    googleSheet: {
      enabled: false,
      endpoint: "",
      mapping: "reserved-for-google-sheet-columns"
    }
  }
};

const DATA_CACHE = new Map();

export async function getJson(url) {
  if (DATA_CACHE.has(url)) return DATA_CACHE.get(url);
  const response = await fetch(url);
  const json = await response.json();
  DATA_CACHE.set(url, json);
  return json;
}

export async function loadAllData() {
  const { json } = DATA_SOURCES.placeholders;
  const [tracks, experiments, notes, talks, news, publications, resources, dashboard, heritageLibrary] = await Promise.all([
    getJson(json.tracks),
    getJson(json.experiments),
    getJson(json.notes),
    getJson(json.talks),
    getJson(json.news),
    getJson(json.publications),
    getJson(json.resources),
    getJson(json.dashboard),
    getJson(json.heritageLibrary)
  ]);
  return { tracks, experiments, notes, talks, news, publications, resources, dashboard, heritageLibrary };
}

export async function loadOrgLogos(fallbackLogos = []) {
  const { logos } = DATA_SOURCES.placeholders.json;
  try {
    const logoItems = await getJson(logos);
    if (!Array.isArray(logoItems) || !logoItems.length) return fallbackLogos;
    const normalized = logoItems
      .filter((item) => item?.src)
      .map((item) => ({
        src: item.src,
        alt: item.alt ?? "",
        shape: item.shape ?? "wide"
      }));
    return normalized.length ? normalized : fallbackLogos;
  } catch (error) {
    console.warn("未能加载 logos.json，已回退到默认 logo 清单。", error);
    return fallbackLogos;
  }
}
