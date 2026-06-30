export const DEFAULT_SOLAR_ASSUMPTIONS = {
  roomFloorAreaM2: 50,
  roomHeightM: 2.7,
  envelopeHeatTransferWPerM2K: 0.32,
  outsideTempC: -60,
  internalHeatGainW: 600,
  sunlightHours: 8,
  storageHours: 16,
  solarIrradianceWPerM2: 1361,
  panelEfficiency: 0.3,
  batteryRoundTripEfficiency: 0.85,
};

function assertFiniteNumber(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
}

function mergeAssumptions(overrides) {
  const assumptions = { ...DEFAULT_SOLAR_ASSUMPTIONS, ...overrides };

  for (const [key, value] of Object.entries(assumptions)) {
    assertFiniteNumber(value, key);
  }

  if (assumptions.batteryRoundTripEfficiency <= 0 || assumptions.batteryRoundTripEfficiency > 1) {
    throw new RangeError("battery round-trip efficiency must be greater than 0 and no more than 1");
  }

  if (assumptions.panelEfficiency <= 0 || assumptions.panelEfficiency > 1) {
    throw new RangeError("panel efficiency must be greater than 0 and no more than 1");
  }

  if (assumptions.sunlightHours <= 0) {
    throw new RangeError("sunlight hours must be greater than 0");
  }

  if (assumptions.roomFloorAreaM2 <= 0 || assumptions.roomHeightM <= 0) {
    throw new RangeError("room dimensions must be greater than 0");
  }

  return assumptions;
}

export function calculateSolarPanelArea(targetTempC, overrides = {}) {
  const numericTarget = Number(targetTempC);
  assertFiniteNumber(numericTarget, "target temperature");

  const assumptions = mergeAssumptions(overrides);
  const sideLengthM = Math.sqrt(assumptions.roomFloorAreaM2);
  const envelopeAreaM2 =
    2 * assumptions.roomFloorAreaM2 + 4 * sideLengthM * assumptions.roomHeightM;
  const deltaTempC = Math.max(0, numericTarget - assumptions.outsideTempC);
  const heatLossW =
    assumptions.envelopeHeatTransferWPerM2K * envelopeAreaM2 * deltaTempC;
  const heatingPowerW = Math.max(0, heatLossW - assumptions.internalHeatGainW);
  const storedHeatEnergyKWh = (heatingPowerW * assumptions.storageHours) / 1000;
  const batteryChargeEnergyKWh =
    storedHeatEnergyKWh / assumptions.batteryRoundTripEfficiency;
  const directHeatEnergyKWh = (heatingPowerW * assumptions.sunlightHours) / 1000;
  const totalSolarEnergyKWh = directHeatEnergyKWh + batteryChargeEnergyKWh;
  const solarEnergyPerM2KWh =
    (assumptions.solarIrradianceWPerM2 *
      assumptions.panelEfficiency *
      assumptions.sunlightHours) /
    1000;
  const panelAreaM2 = totalSolarEnergyKWh / solarEnergyPerM2KWh;

  return {
    ...assumptions,
    targetTempC: numericTarget,
    envelopeAreaM2,
    deltaTempC,
    heatingPowerKW: heatingPowerW / 1000,
    directHeatEnergyKWh,
    storedHeatEnergyKWh,
    batteryChargeEnergyKWh,
    batteryLossEnergyKWh: batteryChargeEnergyKWh - storedHeatEnergyKWh,
    totalSolarEnergyKWh,
    solarEnergyPerM2KWh,
    panelAreaM2,
  };
}

export function formatSolarResult(value, unit = "m²") {
  if (!Number.isFinite(value)) return "无法计算";
  return `${Math.ceil(value * 10) / 10} ${unit}`;
}
