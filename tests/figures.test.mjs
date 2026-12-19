import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { getSupportedLanguages } from "../assets/js/i18n.js";
import { briefMarkup, transferMarkup } from "../assets/js/pages/briefs.js";

const path = file => new URL("../" + file, import.meta.url);

test("研究图无需脚本也能访问本地原图", () => {
  for (const [page, total] of Object.entries({ index: 1, history: 3, hedge: 1, access: 1 })) {
    const html = readFileSync(path(page + ".html"), "utf8");
    const links = [...html.matchAll(/<a data-figure="(\w+)" href="\/([^"]+)">\s*<img src="\/([^"]+)"[^>]*alt="([^"]+)"/g)];
    assert.equal(links.length, total, page);
    for (const [, key, href, src, alt] of links) {
      assert.equal(href, src, key);
      assert.ok(existsSync(path(src)) && alt.trim(), src);
    }
  }
});

for (const lang of getSupportedLanguages()) {
  test(lang + " 读图说明、工具名称和图注独立完整", () => {
    const locale = JSON.parse(readFileSync(path("locales/" + lang + ".json"), "utf8"));
    for (const key of ["open", "zoomIn", "zoomOut", "fit", "close", "original", "setupTitle", "setup", "imaging", "water", "energy"]) {
      assert.ok(locale.figures[key]?.trim(), key);
    }
    const markup = transferMarkup(locale);
    for (const [index, key] of [[1, "imaging"], [2, "water"]]) {
      const alt = locale.home.hero.slides[index].alt;
      assert.ok(markup.includes('alt="' + alt + '"'));
      assert.notEqual(alt, locale.history.cases[key].caption);
      assert.notEqual(alt, locale.figures[key]);
    }
    assert.ok(briefMarkup("hedge", locale).includes('alt="' + locale.hedge.diagram + '"'));
  });
}
