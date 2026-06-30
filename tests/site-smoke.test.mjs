import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const readText = (path) => readFile(new URL(path, root), "utf8");

assert.equal(existsSync(new URL("index.html", root)), true, "index.html should exist for GitHub Pages");
assert.equal(existsSync(new URL("styles.css", root)), true, "styles.css should exist");
assert.equal(existsSync(new URL("script.js", root)), true, "script.js should exist");
assert.equal(existsSync(new URL("solar-calculator.js", root)), true, "solar calculator should exist");
assert.equal(existsSync(new URL("data/research-log.json", root)), true, "research log JSON should exist");
assert.equal(existsSync(new URL("assets/moon-surface.jpg", root)), true, "moon surface image should exist");
assert.equal(existsSync(new URL("assets/earthrise.jpg", root)), true, "earthrise image should exist");
assert.equal(existsSync(new URL("assets/lunar-polar-shadow.jpg", root)), true, "lunar polar shadow image should exist");

const html = await readText("index.html");
assert.match(html, /月球生态农场/);
assert.match(html, /研究日志/);
assert.match(html, /月球图像资料/);
assert.match(html, /NASA 图片资料/);
assert.match(html, /太阳能板面积估算器/);
assert.match(html, /id="target-temperature"/);
assert.match(html, /id="solar-panel-area"/);
assert.match(html, /data-module="crops"/);
assert.match(html, /data-module="water"/);
assert.match(html, /data-module="ems"/);
assert.match(html, /assets\/lunar-farm-overview\.png/);
assert.match(html, /assets\/moon-surface\.jpg/);
assert.match(html, /assets\/earthrise\.jpg/);
assert.match(html, /assets\/lunar-polar-shadow\.jpg/);

const script = await readText("script.js");
assert.match(script, /research-log\.json/);
assert.match(script, /renderResearchLog/);
assert.match(script, /initSolarCalculator/);

const calculator = await readText("solar-calculator.js");
assert.match(calculator, /calculateSolarPanelArea/);
assert.match(calculator, /batteryRoundTripEfficiency/);

const log = JSON.parse(await readText("data/research-log.json"));
assert.ok(Array.isArray(log.entries), "entries should be an array");
assert.ok(log.entries.length >= 2, "seed log should include at least two entries");
assert.ok(log.entries.every((entry) => entry.date && entry.title && entry.summary));
