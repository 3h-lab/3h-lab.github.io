import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getSupportedLanguages } from "../assets/js/i18n.js";
import { citation, filterPublications } from "../assets/js/pages/publications.js";

const read = file => JSON.parse(readFileSync(new URL("../" + file, import.meta.url), "utf8"));
const papers = read("data/public/publications.json");

test("公开题录具有稳定标识、独立 DOI 和完整出处", () => {
  for (const key of ["id", "doi"]) {
    assert.equal(new Set(papers.map(item => item[key].toLowerCase())).size, papers.length);
  }
  for (const item of papers) {
    assert.match(item.id, /^pub-\d+$/);
    assert.match(item.date, /^\d{4}$/);
    assert.match(item.doi, /^10\.\d{4,9}\/\S+$/);
    assert.equal(item.link, "https://doi.org/" + item.doi);
    assert.ok(item.title.en && item.title.zh && item.venue.en && item.volume && item.pages);
    assert.ok(item.authors.en.split(", ").includes("Hong Xu"));
    assert.doesNotMatch(citation(item), /[<>]|undefined|Collaborating Research Team/);
  }
});

for (const lang of getSupportedLanguages()) {
  test(lang + " 题录关键词、作者、DOI 和组合筛选", () => {
    const locale = read("locales/" + lang + ".json");
    const labels = locale.publications;
    const find = filters => filterPublications(papers, labels, filters);
    for (const paper of papers) {
      assert.ok(labels.kinds[paper.kind]);
      for (const topic of paper.topics) assert.ok(labels.topics[topic]);
      assert.deepEqual(find({ q: paper.link }), [paper]);
    }
    const water = find({ collection: "fuel-cell-water" });
    assert.equal(water.length, Number(locale.home.collaboration.stats[0].value));
    assert.deepEqual(find({ q: "buhrer 2022", collection: "fuel-cell-water" }).map(p => p.id), ["pub-062"]);
    assert.deepEqual(find({ kind: "proceedings", topic: "imaging", year: "2017" }).map(p => p.id), ["pub-073"]);
    assert.equal(find({ q: "SnO2" })[0].id, "pub-074");
    assert.equal(find({ q: "not-an-existing-paper" }).length, 0);
    const years = find({ sort: "date-asc" }).map(p => p.date);
    assert.deepEqual(years, [...years].sort());
  });
}
