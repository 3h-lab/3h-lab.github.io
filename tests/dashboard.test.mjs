import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { previewEntries } from "../assets/js/pages/dashboard.js";
import { readPreview, storePreview } from "../assets/js/auth.js";

const data = {};
for (const key of ["resources", "notes", "talks", "news"]) {
  data[key] = JSON.parse(readFileSync(new URL("../data/public/" + key + ".json", import.meta.url), "utf8"));
}

test("四语工作台的公开条目可用同一组标识收藏", () => {
  const ids = Object.values(data).flat().map(item => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const lang of ["zh", "en", "fr", "de"]) {
    const entries = previewEntries(data, lang);
    assert.deepEqual(entries.map(item => item.id), ids);
    for (const entry of entries) {
      assert.ok(entry.id && entry.title && entry.summary, lang + ":" + entry.id);
      assert.match(entry.href, /^\/[a-z-]+\.html(?:[?#]|$)/);
    }
  }
});

test("预览状态区分旧数据、空收藏和已收藏，不可用存储不会中断页面", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  let raw = "{}";
  try {
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: { getItem: () => raw, setItem: (_, value) => { raw = value; } }
    });
    assert.equal(readPreview(), null);
    assert.ok(storePreview([]));
    assert.deepEqual(readPreview(), new Set());
    assert.ok(storePreview(["a", "a", "b"]));
    assert.deepEqual(readPreview(), new Set(["a", "b"]));
    delete globalThis.sessionStorage;
    assert.equal(readPreview(), null);
    assert.equal(storePreview([]), false);
  } finally {
    if (original) Object.defineProperty(globalThis, "sessionStorage", original);
    else delete globalThis.sessionStorage;
  }
});
