import assert from "node:assert/strict";
import {
  DEFAULT_SOLAR_ASSUMPTIONS,
  calculateSolarPanelArea,
  formatSolarResult,
} from "../solar-calculator.js";

const estimate = calculateSolarPanelArea(22);

assert.equal(DEFAULT_SOLAR_ASSUMPTIONS.batteryRoundTripEfficiency, 0.85);
assert.equal(estimate.targetTempC, 22);
assert.equal(estimate.batteryRoundTripEfficiency, 0.85);
assert.ok(Math.abs(estimate.panelAreaM2 - 33.08) < 0.05, "22°C estimate should be about 33.08 m²");
assert.ok(Math.abs(estimate.heatingPowerKW - 4.03) < 0.01, "heating power should be about 4.03 kW");
assert.ok(estimate.batteryChargeEnergyKWh > estimate.storedHeatEnergyKWh, "battery efficiency loss should increase stored energy demand");

const perfectBattery = calculateSolarPanelArea(22, { batteryRoundTripEfficiency: 1 });
assert.ok(
  estimate.panelAreaM2 > perfectBattery.panelAreaM2,
  "real battery efficiency should require more panel area than a perfect battery",
);

assert.equal(formatSolarResult(estimate.panelAreaM2), "33.1 m²");
assert.throws(() => calculateSolarPanelArea("warm"), /target temperature/i);
assert.throws(() => calculateSolarPanelArea(22, { batteryRoundTripEfficiency: 0 }), /battery/i);
