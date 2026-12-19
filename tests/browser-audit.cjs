// 本地验收脚本。依赖由检查环境提供，不作为网站依赖部署。
const { chromium } = require("playwright");
const { readdirSync } = require("node:fs");
const assert = require("node:assert/strict");

const base = "http://127.0.0.1:4173";
const pages = ["", "sdg/"].flatMap(dir => readdirSync(dir || ".")
  .filter(name => name.endsWith(".html")).map(name => dir + name));

async function checkFocus(page) {
  await page.locator("main").evaluate(main => {
    main.tabIndex = -1;
    main.focus();
  });
  let count = 0;
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let i = 0; i < 500; i++) {
      await page.keyboard.press(key);
      const state = await page.evaluate(() => {
        const node = document.activeElement;
        if (!node.closest("main")) return null;
        const rect = node.getBoundingClientRect();
        const header = document.querySelector(".site-header").getBoundingClientRect();
        const control = node.closest(".publications-search") || node;
        return {
          name: node.className || node.tagName,
          visible: rect.top >= header.bottom - 1 && rect.bottom <= innerHeight + 1 &&
            rect.width > 0 && rect.height > 0 && getComputedStyle(control).outlineStyle !== "none"
        };
      });
      if (!state) break;
      assert.ok(state.visible, key + " 焦点不可见：" + state.name);
      assert.ok(i < 499, "焦点未离开正文");
      count++;
    }
  }
  return count;
}

async function checkFigures(page) {
  let count = 0;
  for (const [file, figures] of Object.entries({
    index: ["setup", "imaging", "water"], history: ["setup", "water", "imaging"],
    hedge: ["energy"], access: ["setup"]
  })) {
    for (const [lang, width, height] of [["zh", 390, 844], ["en", 1440, 900], ["fr", 820, 390], ["de", 320, 568]]) {
      await page.setViewportSize({ width, height });
      await page.goto(base + "/" + file + ".html?lang=" + lang);
      await page.waitForSelector("a[data-figure][aria-haspopup]");
      for (const key of figures) {
        if (file === "index" && key !== "setup") await page.locator("[data-hero-next]").click();
        const link = page.locator("a[data-figure=" + key + "]");
        await link.focus();
        await page.keyboard.press("Enter");
        const dialog = page.locator("dialog[open]");
        await dialog.waitFor();
        await dialog.locator("img").evaluateAll(images => Promise.all(images.map(image => image.decode())));
        assert.equal(await dialog.locator("a").getAttribute("href"), await link.evaluate(a => a.href));
        assert.ok(await dialog.locator("#figure-description").innerText());
        const view = dialog.locator(".figure-window");
        const fits = () => view.evaluate(e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1);
        assert.ok(await fits());
        for (let i = 0; i < 4; i++) await page.keyboard.press("+");
        assert.equal(await dialog.locator("output").innerText(), "300%");
        assert.ok(await view.evaluate(e => e.scrollLeft > 0 || e.scrollTop > 0));
        await page.keyboard.press("0");
        assert.ok(await fits());
        await page.keyboard.press("Escape");
        assert.ok(await link.evaluate(a => a === document.activeElement));
        count++;
      }
    }
  }
  console.log("读图与键盘复位检查", count);
}

async function audit(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  await page.route("https://**", route => route.abort());
  const issues = [];
  page.on("pageerror", error => issues.push(error.message));
  if (process.argv.includes("--figures")) {
    await checkFigures(page);
    assert.deepEqual(issues, []);
    return;
  }
  await page.goto(base + "/access.html?lang=zh");
  await page.locator("[data-access-form] button").click();
  await page.waitForURL("**/dashboard.html");
  const focus = process.argv.includes("--focus");
  const views = focus ? [390, 768, 820, 1024, 1440].map(width => ["zh", width])
    : [["zh", 1440], ["en", 390], ["de", 820], ["fr", 320]];
  let count = 0;
  for (const [lang, width] of views) {
    await page.setViewportSize({ width, height: 800 });
    for (const file of pages) {
      try {
        await page.goto(base + "/" + file + "?lang=" + lang);
        await page.waitForSelector("footer a", { state: "attached" });
        assert.equal(new URL(page.url()).pathname, "/" + file);
        await page.waitForTimeout(120);
        if (focus) {
          count += await checkFocus(page);
        } else {
          await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
          const violations = await page.evaluate(async () => {
            const result = await axe.run(document, { runOnly: {
              type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
            } });
            return result.violations.map(rule => [rule.id, rule.nodes.map(n => n.target)]);
          });
          assert.deepEqual(violations, []);
          count++;
        }
      } catch (error) {
        issues.push([file, lang, width, error.message]);
      }
    }
  }
  console.log(focus ? "正文焦点移动次数" : "无障碍检查页面数", count);
  assert.deepEqual(issues, []);
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await audit(browser);
  } finally {
    await browser.close();
  }
})();
