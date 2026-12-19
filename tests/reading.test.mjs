import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = file => JSON.parse(readFileSync(new URL("../" + file, import.meta.url), "utf8"));
const [tracks, experiments, notes] = ["tracks", "experiments", "notes"].map(key => read("data/public/" + key + ".json"));
const entries = [...tracks, ...experiments, ...notes];

test("研究页的内部路径、算例锚点和出处保持可用", () => {
  assert.equal(new Set(entries.map(item => item.id)).size, entries.length);
  for (const item of entries) {
    for (const href of [item.href, item.relatedHref].filter(Boolean)) {
      assert.ok(href.startsWith("/"));
      assert.ok(existsSync(new URL(".." + href.split(/[?#]/)[0], import.meta.url)), href);
    }
    if (item.reference) assert.equal(new URL(item.reference).protocol, "https:");
  }
  for (const id of ["note-1", "note-2", "note-3"]) {
    assert.ok(notes.find(note => note.id === id)?.reference);
    assert.ok(tracks.some(track => track.relatedHref === "/notes.html#" + id));
  }
});

for (const lang of ["zh", "en", "fr", "de"]) {
  test(lang + " 研究条目、算例及判断边界齐全", () => {
    const labels = read("locales/" + lang + ".json").notes;
    for (const key of ["example", "limit", "revised"]) assert.ok(labels[key].trim());
    for (const item of entries) {
      const keys = ["title", "excerpt", "body", "action"];
      if (item.relatedHref) keys.push("relatedLabel");
      if (item.reference) keys.push("referenceLabel");
      if (item.example) keys.push("example", "limit");
      for (const key of keys) assert.ok(item[key]?.[lang]?.trim(), item.id + " " + key);
    }
    const results = [12 * 1.2 * 0.8, 1200000 / 110000, 105 / 210];
    results.forEach((value, i) => {
      const note = notes.find(item => item.id === "note-" + (i + 1));
      assert.match(note.revised, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(note.example[lang].includes(value.toLocaleString(lang, { maximumFractionDigits: 2 })));
    });
  });
}
