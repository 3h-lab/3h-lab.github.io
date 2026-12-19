import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getSupportedLanguages } from "../assets/js/i18n.js";
import { researchPath } from "../assets/js/pages/research-path.js";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const inventory = JSON.parse(read("locales/en.json")).home;

for (const language of getSupportedLanguages()) {
  test(language + " 首页案例、研究问题和经历有完整的资料", () => {
    const { home, history, sdg } = JSON.parse(read("locales/" + language + ".json"));
    assert.equal(home.hero.slides.length, 3);
    for (const slide of home.hero.slides) {
      for (const key of ["source", "alt", "title", "question", "action"]) assert.ok(slide[key]?.trim(), key);
    }
    assert.deepEqual(home.spotlight.items.map(i => i.key), inventory.spotlight.items.map(i => i.key));
    for (const topic of home.spotlight.items) assert.match(topic.detail, /[?？]$/);
    for (const entry of researchPath(history.founder)) assert.ok(entry.title && entry.text, entry.key);
    for (const key of ["study", "events", "studyCities", "eventsCities"]) assert.ok(home.collaboration[key], key);
    assert.equal(Object.keys(sdg.questions).length, 17);
    for (const [id, entry] of Object.entries(sdg.questions)) {
      assert.ok(entry.question && entry.metric && entry.method, id);
      assert.ok(read("sdg/" + id + ".html").includes('data-sdg-id="' + id + '"'), id);
    }
  });
}
