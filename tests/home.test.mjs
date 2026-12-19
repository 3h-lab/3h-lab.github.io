import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getSupportedLanguages } from "../assets/js/i18n.js";
import { researchPath } from "../assets/js/pages/research-path.js";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const inventory = JSON.parse(read("locales/en.json")).home;
const index = read("index.html");

test("首页预排版与语言包使用相同的标题、方法和案例", () => {
  for (const language of getSupportedLanguages()) {
    const { focus, hero } = JSON.parse(read("locales/" + language + ".json")).home;
    const copy = {
      question: focus.question, method: focus.method, label: hero.label,
      previous: hero.previous, next: hero.next, slide: hero.slides[0]
    };
    if (language === "en") {
      for (const text of [copy.question, copy.method, copy.label, copy.previous, copy.next, ...Object.values(copy.slide)]) {
        assert.ok(index.includes(text), text);
      }
    } else {
      assert.ok(index.includes(language + ": " + JSON.stringify(copy)), language);
    }
  }
});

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
