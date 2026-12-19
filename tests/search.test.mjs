import test from "node:test";
import assert from "node:assert/strict";
import { matchEntries } from "../assets/js/pages/search.js";
import { goals } from "../assets/js/pages/goals.js";
import { normalize } from "../assets/js/core/search-text.js";

test("按独立词匹配作者、年份和化学式，忽略重音及大小写", () => {
  const index = ["Bührer, H. Xu · 2022", "SnO₂", "Bührer · 2021"].map(text => ({ searchText: normalize(text) }));
  assert.deepEqual(matchEntries(index, "2022  Buhrer", goals), [index[0]]);
  assert.deepEqual(matchEntries(index, "sno2", goals), [index[1]]);
  assert.deepEqual(matchEntries(index, "  ", goals), index);
  assert.deepEqual(matchEntries(index, "2023", goals), []);
});

test("中英文 SDG、法语 ODD 和完整指标号均唯一命中", () => {
  const index = goals.map(goal => ({ type: "sdg", href: goal.href, searchText: "sdg " + goal.id + " " + goal.indicator }));
  for (const [i, goal] of goals.entries()) {
    for (const term of ["sdg" + (i + 1), "ODD " + goal.id, goal.indicator]) {
      assert.deepEqual(matchEntries(index, term, goals), [index[i]]);
    }
  }
});
