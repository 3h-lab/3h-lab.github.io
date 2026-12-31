export const DATA_SOURCES = {
  mode: "json",
  placeholders: {
    json: {
      tracks: "/dev/data/public/tracks.json?v=reading-20",
      experiments: "/dev/data/public/experiments.json?v=reading-20",
      notes: "/dev/data/public/notes.json?v=reading-20",
      talks: "/dev/data/public/talks.json?v=events-17",
      news: "/dev/data/public/news.json?v=events-17",
      publications: "/dev/data/public/publications.json?v=catalog-16",
      resources: "/dev/data/public/resources.json?v=goals-18",
      heritageLibrary: "/dev/data/public/heritage-library.json?v=goals-18",
      logos: "/dev/data/public/logos.json"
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
  return loadDataKeys(Object.keys(json).filter((key) => key !== "logos"));
}

export async function loadDataKeys(keys = []) {
  const { json } = DATA_SOURCES.placeholders;
  const uniqueKeys = [...new Set(keys)].filter((key) => key in json && key !== "logos");
  const entries = await Promise.all(uniqueKeys.map(async (key) => [key, await getJson(json[key])]));
  return Object.fromEntries(entries);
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
