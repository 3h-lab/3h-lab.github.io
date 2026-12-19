import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { buildModels, decisionShares } from "../assets/js/pages/team-models.js";
import { AGENT_API_CATALOG } from "../assets/js/core/agent-api-catalog.js";

const catalog = new Set(AGENT_API_CATALOG.flatMap(group => group.models.map(model => model.name)));
const readCopy = async lang => JSON.parse(await readFile(new URL(`../locales/team/${lang}.json`, import.meta.url), "utf8"));
const source = await readCopy("zh");

for (const lang of ["zh", "en", "de", "fr"]) {
  test(`${lang} 的岗位、模型和职责完整且可定位`, async () => {
    const copy = await readCopy(lang);
    assert.deepEqual(Object.keys(copy).sort(), Object.keys(source).sort());
    const models = buildModels(copy);
    assert.deepEqual(models.map(model => model.posts.length), [13, 8, 8, 10]);
    const ids = new Set();
    for (const model of models) {
      for (const post of model.posts) {
        assert.ok(!ids.has(post.id) && post.role && post.duties.length >= 2, post.id);
        assert.ok(catalog.has(post.agent), post.agent);
        assert.ok(post.weight > 0);
        ids.add(post.id);
      }
      const weights = model.posts.map(post => post.agent === "Unassigned" ? 0 : post.weight);
      const shares = decisionShares(weights);
      assert.equal(shares.reduce((sum, share) => sum + share, 0), 100);
      weights.forEach((weight, i) => { if (!weight) assert.equal(shares[i], 0); });
    }
    assert.equal(ids.size, Object.keys(copy.roles).length);
  });
}

test("未分配岗位不参与决策，整数余数按稳定顺序分配", () => {
  assert.deepEqual(decisionShares([0, 0]), [0, 0]);
  assert.deepEqual(decisionShares([1, 0, 1, 1]), [34, 0, 33, 33]);
  assert.deepEqual(decisionShares([0, 4, 0]), [0, 100, 0]);
});
