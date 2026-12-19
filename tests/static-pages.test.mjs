import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { files, publicFiles, canonical, sitemap, staticPage } from "../scripts/static-pages.mjs";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("站点地图与公开页一致，工具页不出现在索引中", () => {
  assert.equal(read("sitemap.xml"), sitemap());
  assert.ok(read("robots.txt").includes("Sitemap: " + canonical("sitemap.xml")));
  assert.deepEqual(files.filter(f => !publicFiles.includes(f)), ["404.html", "access.html", "dashboard.html", "search.html"]);
  for (const file of files) {
    assert.equal(read(file).includes('name="robots" content="noindex"'), !publicFiles.includes(file), file);
  }
});

test("公开页的标题、摘要、分享信息、结构化数据和静态正文保持同步", () => {
  const titles = new Set();
  for (const file of publicFiles) {
    const html = read(file);
    assert.equal(staticPage(file), html, file + " 请运行 node scripts/static-pages.mjs --write");
    assert.equal(html.match(/<h1\b/g)?.length, 1, file);
    assert.doesNotMatch(html, /<h[123][^>]*>\s*<\/h[123]>/, file);
    const title = html.match(/<title>(.+?)<\/title>/)[1];
    const summary = html.match(/name="description" content="([^"]+)"/)[1];
    assert.ok(!titles.has(title), title);
    titles.add(title);
    assert.ok(html.includes('rel="canonical" href="' + canonical(file) + '"'), file);
    for (const [key, value] of Object.entries({ title, description: summary, url: canonical(file) })) {
      assert.ok(html.includes('property="og:' + key + '" content="' + value + '"'), file);
    }
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
    assert.equal(schema.url, canonical(file));
    assert.equal(schema.description, summary);
    assert.equal(schema.name, file === "index.html" ? "3H Lab" : title);
  }
});

test("静态专题和论文页保留官方出处及原文链接，目录锚点可达", () => {
  for (const file of publicFiles) {
    const html = read(file);
    if (file.startsWith("sdg/")) {
      assert.equal(html.match(/class="sdg-post__section-row"/g)?.length, 3);
      assert.match(html, /href="https:\/\/unstats\.un\.org/);
      assert.equal(html.match(/aria-current="page"/g)?.length, 1);
    }
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(html.includes('id="' + id + '"'), file + "#" + id);
    }
  }
  const catalog = read("publications.html");
  for (const item of JSON.parse(read("data/public/publications.json"))) {
    assert.ok(catalog.includes('href="' + item.link + '"'), item.id);
  }
  assert.ok(!catalog.includes("data-copy"));
});
