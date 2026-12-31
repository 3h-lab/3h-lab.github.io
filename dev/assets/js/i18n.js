const DEFAULT_LANG = "en";
const SUPPORTED_LANGS = ["zh", "en", "fr", "de"];
const CACHE = new Map();

function getByPath(object, path) {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), object);
}

export function getSupportedLanguages() {
  return [...SUPPORTED_LANGS];
}

export function resolveInitialLanguage() {
  try {
    const saved = window.localStorage.getItem("hx-lab-lang");
    if (SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // 禁用存储时仍可通过网址切换语言。
  }
  return DEFAULT_LANG;
}

export async function loadLocale(lang) {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
  if (CACHE.has(safeLang)) return CACHE.get(safeLang);
  const response = await fetch(`/dev/locales/${safeLang}.json`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`读取语言文件失败：${safeLang} (${response.status})`);
  const json = await response.json();
  CACHE.set(safeLang, json);
  return json;
}

export function setLanguage(lang) {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
  try {
    window.localStorage.setItem("hx-lab-lang", safeLang);
  } catch {
    // 语言只在当前页面生效。
  }
  document.documentElement.lang = safeLang;
  return safeLang;
}

export function translate(locale, path, fallback = "") {
  const value = getByPath(locale, path);
  return value ?? fallback;
}

export function applyLocaleToDom(locale) {
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    const value = translate(locale, key, "");
    node.textContent = value;
  });
}
