import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { goals } from "../assets/js/pages/goals.js";
import { getSupportedLanguages } from "../assets/js/i18n.js";

const path = file => new URL("../" + file, import.meta.url);
const read = file => readFileSync(path(file), "utf8");
const resources = JSON.parse(read("data/public/resources.json"));
const patents = JSON.parse(read("data/public/heritage-library.json"));

test("17 个目标与静态页面、图标、对照文件和延伸阅读路径一致", () => {
  assert.equal(goals.length, 17);
  for (const [index, goal] of goals.entries()) {
    const number = index + 1;
    assert.equal(Number(goal.id), number);
    assert.equal(goal.href, "/sdg/" + number + ".html");
    assert.ok(read(goal.href.slice(1)).includes('data-sdg-id="' + number + '"'));
    assert.ok(existsSync(path("assets/img/sdg_logo/sdg" + number + ".png")));
    assert.ok(existsSync(path(goal.pillar + ".html")));
    assert.ok(goals[goal.related - 1] && goal.related !== number);
    assert.equal(Number(goal.indicator.split(".")[0]), number);
    assert.equal(new URL(goal.metadata).hostname, "unstats.un.org");
    assert.ok(goal.metadata.endsWith("/Metadata-" + goal.indicator.split(".").map(x => x.padStart(2, "0")).join("-") + ".pdf"));
  }
});

test("资料库站内路径存在，专利链接匹配公开号", () => {
  for (const entry of resources) {
    const url = new URL(entry.href, "https://3hlab.h-xu.com");
    assert.equal(url.host, "3hlab.h-xu.com");
    assert.ok(existsSync(path(url.pathname.slice(1))));
    if (url.hash) assert.ok(read(url.pathname.slice(1)).includes('id="' + url.hash.slice(1) + '"'));
  }
  for (const entry of patents) {
    assert.equal(entry.link, "https://patents.google.com/patent/" + entry.id + "/en");
  }
});

for (const lang of getSupportedLanguages()) {
  test(lang + " 专题范围、对照和资料库字段完整", () => {
    const { entries } = JSON.parse(read("locales/sdg/" + lang + ".json"));
    const { questions } = JSON.parse(read("locales/" + lang + ".json")).sdg;
    for (const [i, goal] of goals.entries()) {
      const { question, metric, method } = questions[i + 1];
      const { scope, indicator } = entries[i + 1];
      for (const value of [goal[lang], question, metric, method, scope, indicator]) assert.ok(value.trim());
    }
    for (const resource of resources) {
      for (const key of ["type", "title", "description", "action"]) assert.ok(resource[key][lang].trim());
      if (resource.reference) assert.ok(resource.referenceLabel[lang].trim());
    }
    for (const patent of patents) assert.ok(patent.title[lang].trim());
  });
}
