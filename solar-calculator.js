export const DEFAULT_LUNAR_FARM_INPUTS = Object.freeze({
  T_outside: -60,
  sunHours: 8,
  angleEfficiency: 0.75,
  dustLoss: 0.15,
  tempEfficiency: 0.95,
  T_inside: 26,
  habitatArea: 50,
  shellArea: 120,
  uValue: 0.04,
  regolithDepth: 2,
  thermalCOP: 1.5,
  wasteHeatRecovery: 10,
  growArea: 50,
  ledPowerDensity: 150,
  lightHours: 16,
  waterPumpPower: 0.5,
  airCirculationPower: 0.8,
  co2RemovalPower: 0.6,
  controlPower: 0.3,
  oxygenPower: 0.8,
  robotEnergy: 3,
  pvEfficiency: 0.3,
  batteryRoundTripEfficiency: 0.85,
  usableDepthOfDischarge: 0.8,
  batteryTempFactor: 0.9,
  batteryAgingFactor: 0.85,
  converterEfficiency: 0.95,
  safetyMargin: 1.5,
  storageHours: 16,
});

export const ENVIRONMENT_PRESETS = Object.freeze({
  highland: Object.freeze({
    T_outside: -20,
    sunHours: 12,
    angleEfficiency: 0.85,
    dustLoss: 0.1,
  }),
  shadow: Object.freeze({
    T_outside: -80,
    sunHours: 6,
    angleEfficiency: 0.65,
    dustLoss: 0.15,
  }),
  lunarNight: Object.freeze({
    T_outside: -170,
    sunHours: 0.5,
    angleEfficiency: 0.3,
    dustLoss: 0.2,
  }),
});

// 每个字段在模型层再次限制范围，避免绕过 HTML 后产生 NaN、Infinity 或负负载。
const INPUT_BOUNDS = Object.freeze({
  T_outside: [-250, 150],
  sunHours: [0.1, 24],
  angleEfficiency: [0.01, 1],
  dustLoss: [0, 0.95],
  tempEfficiency: [0.01, 1],
  T_inside: [-20, 50],
  habitatArea: [0, 10000],
  shellArea: [0, 20000],
  uValue: [0.001, 5],
  regolithDepth: [0, 20],
  thermalCOP: [0.1, 20],
  wasteHeatRecovery: [0, 100000],
  growArea: [0, 10000],
  ledPowerDensity: [0, 2000],
  lightHours: [0, 24],
  waterPumpPower: [0, 1000],
  airCirculationPower: [0, 1000],
  co2RemovalPower: [0, 1000],
  controlPower: [0, 1000],
  oxygenPower: [0, 1000],
  robotEnergy: [0, 100000],
  pvEfficiency: [0.01, 1],
  batteryRoundTripEfficiency: [0.01, 1],
  usableDepthOfDischarge: [0.01, 1],
  batteryTempFactor: [0.01, 1],
  batteryAgingFactor: [0.01, 1],
  converterEfficiency: [0.01, 1],
  safetyMargin: [1, 5],
  storageHours: [0, 24],
});

function clampNumber(value, fallback, min, max) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, numeric));
}

export function normalizeLunarFarmInputs(inputs = {}) {
  const normalized = {};
  for (const [name, fallback] of Object.entries(DEFAULT_LUNAR_FARM_INPUTS)) {
    const [min, max] = INPUT_BOUNDS[name];
    normalized[name] = clampNumber(inputs[name], fallback, min, max);
  }
  return normalized;
}

function getSystemStatus(pvArea) {
  if (pvArea < 50) {
    return {
      level: "low",
      message: "系统状态：低压力运行。当前配置下太阳能面积需求较低。",
    };
  }
  if (pvArea < 120) {
    return {
      level: "medium",
      message: "系统状态：中等压力运行。植物光照和热控是主要能耗来源。",
    };
  }
  return {
    level: "high",
    message: "系统状态：高压力运行。建议提升保温性能、降低光照时间、增加裂变电源或燃料电池备用。",
  };
}

/**
 * 月球生态农场早期能源估算纯函数。
 * 输入会先归一化；返回值保留完整精度，由界面统一格式化为一位小数。
 */
export function calculateLunarFarmEnergy(rawInputs = {}) {
  const inputs = normalizeLunarFarmInputs(rawInputs);
  const {
    T_inside,
    T_outside,
    uValue,
    shellArea,
    thermalCOP,
    wasteHeatRecovery,
    growArea,
    ledPowerDensity,
    lightHours,
    waterPumpPower,
    airCirculationPower,
    co2RemovalPower,
    controlPower,
    oxygenPower,
    robotEnergy,
    storageHours,
    batteryRoundTripEfficiency,
    safetyMargin,
    pvEfficiency,
    angleEfficiency,
    dustLoss,
    tempEfficiency,
    converterEfficiency,
    usableDepthOfDischarge,
    batteryTempFactor,
    batteryAgingFactor,
  } = inputs;

  // 1. 舱体温差和热控日耗电；废热回收不能使结果成为负数。
  const deltaT = Math.abs(T_inside - T_outside);
  const thermalPowerKW = (uValue * shellArea * deltaT) / 1000 / thermalCOP;
  const thermalEnergyKWh = Math.max(0, thermalPowerKW * 24 - wasteHeatRecovery);

  // 2–8. 农场各子系统每日耗电。
  const lightingEnergyKWh = (growArea * ledPowerDensity * lightHours) / 1000;
  const waterEnergyKWh = waterPumpPower * 24;
  const airEnergyKWh = airCirculationPower * 24;
  const co2EnergyKWh = co2RemovalPower * 24;
  const controlEnergyKWh = controlPower * 24;
  const oxygenEnergyKWh = oxygenPower * 24;
  const robotEnergyKWh = robotEnergy;

  // 9. 每日总耗电。
  const dailyLoadKWh =
    thermalEnergyKWh +
    lightingEnergyKWh +
    waterEnergyKWh +
    airEnergyKWh +
    co2EnergyKWh +
    controlEnergyKWh +
    oxygenEnergyKWh +
    robotEnergyKWh;

  // 10. 阴影期储能及需要由太阳能补回的充电能量。
  const averageLoadKW = dailyLoadKWh / 24;
  const storageEnergyNeededKWh = averageLoadKW * storageHours;
  const storageRechargeEnergyKWh = storageEnergyNeededKWh / batteryRoundTripEfficiency;

  // 11–12. 日照期直接供电和带生命保障冗余后的太阳能总需求。
  const directDayEnergyKWh = Math.max(0, dailyLoadKWh - storageEnergyNeededKWh);
  const solarEnergyRequiredKWh =
    (directDayEnergyKWh + storageRechargeEnergyKWh) * safetyMargin;

  // 13. 光伏、电气、入射角、月尘和温度损失共同形成综合效率。
  const systemSolarEfficiency =
    pvEfficiency *
    angleEfficiency *
    (1 - dustLoss) *
    tempEfficiency *
    converterEfficiency;

  // 14. 太阳常数固定采用 1361 W/m²。
  const solarIrradianceKW = 1361 / 1000;
  const pvArea =
    solarEnergyRequiredKWh /
    (solarIrradianceKW * inputs.sunHours * systemSolarEfficiency);

  // 15. DOD、低温折减和老化只影响所需电池标称容量。
  const requiredBatteryCapacityKWh =
    storageEnergyNeededKWh /
    (usableDepthOfDischarge * batteryTempFactor * batteryAgingFactor);

  const loadBreakdown = [
    { key: "thermal", label: "热控", energyKWh: thermalEnergyKWh },
    { key: "lighting", label: "植物光照", energyKWh: lightingEnergyKWh },
    { key: "water", label: "水循环", energyKWh: waterEnergyKWh },
    { key: "airCo2", label: "空气 / CO₂", energyKWh: airEnergyKWh + co2EnergyKWh },
    { key: "oxygen", label: "制氧", energyKWh: oxygenEnergyKWh },
    { key: "control", label: "控制系统", energyKWh: controlEnergyKWh },
    { key: "robot", label: "除尘 / 机器人", energyKWh: robotEnergyKWh },
  ].map((item) => ({
    ...item,
    percentage: dailyLoadKWh > 0 ? (item.energyKWh / dailyLoadKWh) * 100 : 0,
  }));

  return {
    ...inputs,
    deltaT,
    thermalPowerKW,
    thermalEnergyKWh,
    lightingEnergyKWh,
    waterEnergyKWh,
    airEnergyKWh,
    co2EnergyKWh,
    controlEnergyKWh,
    oxygenEnergyKWh,
    robotEnergyKWh,
    dailyLoadKWh,
    averageLoadKW,
    storageEnergyNeededKWh,
    storageRechargeEnergyKWh,
    directDayEnergyKWh,
    solarEnergyRequiredKWh,
    systemSolarEfficiency,
    solarIrradianceKW,
    pvArea,
    requiredBatteryCapacityKWh,
    loadBreakdown,
    systemStatus: getSystemStatus(pvArea),
  };
}

// 保留旧入口，避免已有外部引用在升级后立即失效。
export function calculateSolarPanelArea(targetTempC, overrides = {}) {
  const result = calculateLunarFarmEnergy({
    ...overrides,
    T_inside: targetTempC,
  });
  return {
    ...result,
    targetTempC: result.T_inside,
    heatingPowerKW: result.thermalPowerKW,
    totalSolarEnergyKWh: result.solarEnergyRequiredKWh,
    panelAreaM2: result.pvArea,
  };
}

export const DEFAULT_SOLAR_ASSUMPTIONS = DEFAULT_LUNAR_FARM_INPUTS;

export function formatSolarResult(value, unit = "m²") {
  if (!Number.isFinite(value)) return "无法计算";
  return `${value.toFixed(1)} ${unit}`;
}
