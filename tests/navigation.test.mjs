import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { getSupportedLanguages } from "../assets/js/i18n.js";

const root = new URL("../", import.meta.url);
const read = file => readFileSync(new URL(file, root), "utf8");

test("页头使用同一版脚本和样式，每个页面提供唯一正文入口", () => {
  const files = ["", "sdg/"].flatMap(dir => readdirSync(new URL(dir, root))
    .filter(name => name.endsWith(".html")).map(name => dir + name));
  const assets = html => Array.from(html.matchAll(/(?:src|href)="(\/assets\/(?:js\/app\.js|css\/(?:tokens|components|pages)\.css)[^"]*)"/g), match => match[1]);
  const expected = assets(read("index.html"));
  assert.equal(expected.length, 4);
  for (const file of files) {
    const html = read(file);
    assert.doesNotMatch(html, /fonts\.googleapis\.com/, file);
    assert.equal(html.match(/<main\b/g)?.length, 1, file);
    assert.equal(html.match(/data-site-header/g)?.length, 1, file);
    assert.deepEqual(assets(html), expected, file);
  }
});

for (const lang of getSupportedLanguages()) {
  test(lang + " 栏目导航与正文章节一一对应且同序", () => {
    const locale = JSON.parse(read("locales/" + lang + ".json"));
    for (const key of ["language", "skip", "search", "access", "menu"]) assert.ok(locale.nav[key]?.trim(), key);
    for (const key of ["history", "hedge", "horizon"]) {
      const anchors = key === "history"
        ? Array.from(read("history.html").matchAll(/<section\b[^>]* id="(history-[^"]+)"/g), m => m[1])
          .filter(id => id !== "history-path")
        : locale[key].sections.map(section => section.anchor);
      assert.deepEqual(Object.keys(locale[key].nav).map(id => key + "-" + id), anchors);
    }
  });
}
