import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pages, firstScreen } from "../scripts/first-screen.mjs";

test("内页首屏和目录使用当前四语资源", () => {
  for (const page of pages) {
    const html = readFileSync(new URL("../" + page + ".html", import.meta.url), "utf8");
    assert.ok(html.includes("<script data-first-screen>"), page);
    assert.equal(firstScreen(html), html, page + " 请运行 node scripts/first-screen.mjs --write");
  }
});
