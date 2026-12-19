import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { getSupportedLanguages } from "../assets/js/i18n.js";

const read = key => JSON.parse(readFileSync(new URL("../data/public/" + key + ".json", import.meta.url), "utf8"));
const news = read("news");
const talks = read("talks");
const entries = [...news, ...talks];

test("活动与演讲区分外部出处和站内延伸阅读", () => {
  assert.equal(new Set(entries.map(item => item.id)).size, entries.length);
  for (const item of entries) {
    assert.equal(new URL(item.reference).protocol, "https:");
    assert.match(item.href, /^\/[a-z0-9/-]+\.html(?:[?#]|$)/);
    assert.ok(existsSync(new URL(".." + item.href.split(/[?#]/)[0], import.meta.url)), item.id);
  }
  // 首页取前三条，顺序与活动页一致。
  assert.deepEqual(news.map(item => item.date), news.map(item => item.date).sort().reverse());
  for (const item of news) {
    assert.match(item.group, /^[a-z-]+$/);
    assert.equal(new Date(item.date).toISOString().slice(0, 10), item.date);
  }
});

for (const lang of getSupportedLanguages()) {
  test(lang + " 活动分类与来源说明完整", () => {
    const groups = new Map();
    for (const item of entries) {
      const fields = ["title", "category", "referenceLabel", "action"];
      if (item.group) {
        fields.push("body", "summary");
        if (groups.has(item.group)) assert.equal(groups.get(item.group), item.category[lang]);
        groups.set(item.group, item.category[lang]);
      } else {
        fields.push("location");
      }
      for (const field of fields) assert.ok(item[field]?.[lang]?.trim(), item.id + " " + field);
    }
  });
}
