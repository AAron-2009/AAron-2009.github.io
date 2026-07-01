import assert from "node:assert/strict";
import {
  DEFAULT_LUNAR_FARM_INPUTS,
  ENVIRONMENT_PRESETS,
  calculateLunarFarmEnergy,
  formatSolarResult,
} from "../solar-calculator.js";

const closeTo = (actual, expected, tolerance = 0.001, message = "") => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message} expected ${expected}, received ${actual}`,
  );
};

// 默认输入必须与页面产品规格保持一致。
assert.equal(DEFAULT_LUNAR_FARM_INPUTS.T_outside, -60);
assert.equal(DEFAULT_LUNAR_FARM_INPUTS.T_inside, 26);
assert.equal(DEFAULT_LUNAR_FARM_INPUTS.growArea, 50);
assert.equal(DEFAULT_LUNAR_FARM_INPUTS.batteryRoundTripEfficiency, 0.85);

const estimate = calculateLunarFarmEnergy(DEFAULT_LUNAR_FARM_INPUTS);

// 按需求公式独立核对默认结果。
closeTo(estimate.deltaT, 86, 0.0001, "温差");
closeTo(estimate.thermalPowerKW, 0.2752, 0.0001, "平均热控功率");
closeTo(estimate.thermalEnergyKWh, 0, 0.0001, "废热抵扣后的热控日耗电");
closeTo(estimate.lightingEnergyKWh, 120, 0.0001, "植物光照日耗电");
closeTo(estimate.dailyLoadKWh, 195, 0.0001, "每日总耗电");
closeTo(estimate.averageLoadKW, 8.125, 0.0001, "平均负载");
closeTo(estimate.storageEnergyNeededKWh, 130, 0.0001, "储能部分耗电");
closeTo(estimate.requiredBatteryCapacityKWh, 212.4183, 0.001, "电池标称容量");
closeTo(estimate.systemSolarEfficiency, 0.172603125, 0.000001, "光伏综合效率");
closeTo(estimate.pvArea, 173.968, 0.02, "太阳能板面积");
assert.equal(estimate.systemStatus.level, "high");
assert.equal(estimate.loadBreakdown.length, 7);
closeTo(
  estimate.loadBreakdown.reduce((total, item) => total + item.energyKWh, 0),
  estimate.dailyLoadKWh,
  0.0001,
  "负载占比合计",
);

// 环境模式推荐值必须准确，且月夜极寒模式显著增加面积。
assert.deepEqual(ENVIRONMENT_PRESETS.highland, {
  T_outside: -20,
  sunHours: 12,
  angleEfficiency: 0.85,
  dustLoss: 0.1,
});
assert.deepEqual(ENVIRONMENT_PRESETS.shadow, {
  T_outside: -80,
  sunHours: 6,
  angleEfficiency: 0.65,
  dustLoss: 0.15,
});
assert.deepEqual(ENVIRONMENT_PRESETS.lunarNight, {
  T_outside: -170,
  sunHours: 0.5,
  angleEfficiency: 0.3,
  dustLoss: 0.2,
});
const highland = calculateLunarFarmEnergy({ ...DEFAULT_LUNAR_FARM_INPUTS, ...ENVIRONMENT_PRESETS.highland });
const lunarNight = calculateLunarFarmEnergy({ ...DEFAULT_LUNAR_FARM_INPUTS, ...ENVIRONMENT_PRESETS.lunarNight });
assert.ok(lunarNight.pvArea > highland.pvArea * 20, "月夜模式面积应显著增大");

// 验收敏感性：每个指定参数只影响其应影响的结果。
const colderTemp = calculateLunarFarmEnergy({
  ...DEFAULT_LUNAR_FARM_INPUTS,
  ...ENVIRONMENT_PRESETS.lunarNight,
  T_inside: 20,
});
const warmerTemp = calculateLunarFarmEnergy({
  ...DEFAULT_LUNAR_FARM_INPUTS,
  ...ENVIRONMENT_PRESETS.lunarNight,
  T_inside: 30,
});
assert.ok(warmerTemp.thermalPowerKW > colderTemp.thermalPowerKW);
assert.ok(warmerTemp.pvArea > colderTemp.pvArea);

const shorterLighting = calculateLunarFarmEnergy({ ...DEFAULT_LUNAR_FARM_INPUTS, lightHours: 12 });
assert.ok(estimate.dailyLoadKWh > shorterLighting.dailyLoadKWh + 25);

const dustyPanels = calculateLunarFarmEnergy({ ...DEFAULT_LUNAR_FARM_INPUTS, dustLoss: 0.35 });
assert.ok(dustyPanels.pvArea > estimate.pvArea);
closeTo(dustyPanels.dailyLoadKWh, estimate.dailyLoadKWh);

const shallowDOD = calculateLunarFarmEnergy({
  ...DEFAULT_LUNAR_FARM_INPUTS,
  usableDepthOfDischarge: 0.6,
});
assert.ok(shallowDOD.requiredBatteryCapacityKWh > estimate.requiredBatteryCapacityKWh);
closeTo(shallowDOD.dailyLoadKWh, estimate.dailyLoadKWh);
closeTo(shallowDOD.pvArea, estimate.pvArea);

const extraMargin = calculateLunarFarmEnergy({ ...DEFAULT_LUNAR_FARM_INPUTS, safetyMargin: 2 });
assert.ok(extraMargin.pvArea > estimate.pvArea);
closeTo(extraMargin.dailyLoadKWh, estimate.dailyLoadKWh);

// 非法或越界 UI 数据必须被归一化，结果不能出现 NaN、Infinity 或负面积。
const sanitized = calculateLunarFarmEnergy({
  sunHours: 0,
  thermalCOP: -2,
  pvEfficiency: "not-a-number",
  dustLoss: 4,
  growArea: -50,
  storageHours: 99,
});
for (const value of Object.values(sanitized)) {
  if (typeof value === "number") assert.ok(Number.isFinite(value));
}
assert.ok(sanitized.pvArea >= 0);
assert.ok(sanitized.dailyLoadKWh >= 0);
assert.equal(sanitized.storageHours, 24);

assert.equal(formatSolarResult(estimate.pvArea), "174.0 m²");
