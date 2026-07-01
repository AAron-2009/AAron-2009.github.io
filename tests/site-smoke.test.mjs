import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const readText = (path) => readFile(new URL(path, root), "utf8");

for (const path of [
  "index.html",
  "styles.css",
  "script.js",
  "solar-calculator.js",
  "data/research-log.json",
  "assets/moon-surface.jpg",
  "assets/earthrise.jpg",
  "assets/lunar-polar-shadow.jpg",
]) {
  assert.equal(existsSync(new URL(path, root)), true, `${path} should exist`);
}

const html = await readText("index.html");
assert.match(html, /月球生态农场能源估算模型/);
assert.match(html, /NASA 图片资料/);
assert.match(html, /研究日志/);

// 四组参数及全部指定输入字段。
for (const legend of ["月球环境参数", "生态舱参数", "农场负载参数", "能源系统参数"]) {
  assert.match(html, new RegExp(legend));
}
for (const field of [
  "environmentMode", "T_outside", "sunHours", "angleEfficiency", "dustLoss",
  "tempEfficiency", "T_inside", "habitatArea", "shellArea", "uValue",
  "regolithDepth", "thermalCOP", "wasteHeatRecovery", "growArea", "ledPowerDensity",
  "lightHours", "waterPumpPower", "airCirculationPower", "co2RemovalPower", "controlPower",
  "oxygenPower", "robotEnergy", "pvEfficiency", "batteryRoundTripEfficiency",
  "usableDepthOfDischarge", "batteryTempFactor", "batteryAgingFactor", "converterEfficiency",
  "safetyMargin", "storageHours",
]) {
  assert.match(html, new RegExp(`name="${field}"`), `missing input ${field}`);
}

// 十项输出、负载占比、EMS 状态和模型说明。
for (const id of [
  "solar-panel-area", "daily-load", "average-load", "thermal-load", "thermal-energy",
  "lighting-energy", "water-energy", "air-co2-energy", "oxygen-energy", "battery-capacity",
  "solar-system-efficiency", "load-breakdown", "ems-status", "ems-shedding-advice",
]) {
  assert.match(html, new RegExp(`id="${id}"`), `missing output ${id}`);
}
assert.match(html, /L0 生命保障/);
assert.match(html, /L4 非关键显示与舒适负载/);
assert.match(html, /当前模型为月球生态农场早期估算模型/);
assert.match(html, /script\.js\?v=lunar-energy-1/, "module URL should invalidate the previous calculator cache");
assert.match(html, /styles\.css\?v=lunar-energy-1/, "stylesheet URL should invalidate the previous calculator cache");

const script = await readText("script.js");
assert.match(script, /research-log\.json/);
assert.match(script, /renderResearchLog/);
assert.match(script, /initLunarFarmCalculator/);
assert.match(script, /calculateLunarFarmEnergy/);
assert.match(script, /ENVIRONMENT_PRESETS/);
assert.match(script, /solar-calculator\.js\?v=lunar-energy-1/, "model URL should invalidate the previous calculator cache");

const styles = await readText("styles.css");
assert.match(styles, /scroll-margin-top:\s*120px/, "section anchors should clear the sticky header");

const calculator = await readText("solar-calculator.js");
assert.match(calculator, /calculateLunarFarmEnergy/);
assert.match(calculator, /batteryRoundTripEfficiency/);

const log = JSON.parse(await readText("data/research-log.json"));
assert.ok(Array.isArray(log.entries));
assert.ok(log.entries.length >= 2);
assert.ok(log.entries.every((entry) => entry.date && entry.title && entry.summary));
