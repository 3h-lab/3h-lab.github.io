import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const locales = Object.fromEntries(["en", "zh", "fr", "de"].map(lang =>
  [lang, JSON.parse(readFileSync(new URL("../locales/" + lang + ".json", import.meta.url), "utf8"))]
));

export const pages = "history hedge horizon team about library experiments news notes publications search talks tracks access".split(" ");

// 只替换首屏的纯文字节点。英文作为无脚本回退，其他语言在后续内容排版前写入。
export function firstScreen(html) {
  const clean = html.replace(/\n        <script data-first-screen>[\s\S]*?<\/script>/, "");
  const end = clean.includes('class="page-subnav"') ? "</nav>" : clean.includes('class="preview-entry') ? "</figure>" : "</section>";
  const offset = clean.indexOf(end) + end.length;
  if (offset < end.length) throw Error("缺少首屏结束标记 " + end);
  const keys = [];
  const text = (lang, key) => {
    const value = key.split(".").reduce((o, k) => o[k], locales[lang]);
    if (typeof value !== "string" || !value) throw Error(lang + " " + key);
    return value;
  };
  const top = clean.slice(0, offset).replace(/(data-i18n="([^"]+)"[^>]*>)[^<]*/g, (_, tag, key) => {
    keys.push(key);
    return tag + text("en", key).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  });
  const translations = Object.fromEntries(["zh", "fr", "de"].map(lang => [lang, keys.map(k => text(lang, k))]));
  return top + languageScript(translations, "main [data-i18n]") + clean.slice(offset);
}

export function languageScript(translations, selector) {
  return `
        <script data-first-screen>
          // 由 scripts/first-screen.mjs 生成。
          (() => {
            let lang = new URLSearchParams(location.search).get("lang");
            if (!lang) {
              try { lang = localStorage.getItem("hx-lab-lang"); } catch { /* 使用英文正文 */ }
            }
            const copy = ${JSON.stringify(translations).replaceAll("<", "\\u003c")};
            if (!Object.hasOwn(copy, lang)) return;
            document.documentElement.lang = lang;
            document.querySelectorAll(${JSON.stringify(selector)}).forEach((el, i) => el.textContent = copy[lang][i]);
          })();
        </script>`;
}

if (process.argv.includes("--write") && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const page of pages) {
    const file = new URL("../" + page + ".html", import.meta.url);
    writeFileSync(file, firstScreen(readFileSync(file, "utf8")));
  }
}
