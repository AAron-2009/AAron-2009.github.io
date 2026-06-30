import {
  DEFAULT_SOLAR_ASSUMPTIONS,
  calculateSolarPanelArea,
  formatSolarResult,
} from "./solar-calculator.js";

const logRoot = typeof document !== "undefined" ? document.querySelector("#research-log") : null;

function createTag(tag) {
  const span = document.createElement("span");
  span.className = "log-tag";
  span.textContent = tag;
  return span;
}

function createLogEntry(entry) {
  const article = document.createElement("article");
  article.className = "log-entry";

  const time = document.createElement("time");
  time.dateTime = entry.date;
  time.textContent = entry.date;

  const title = document.createElement("h3");
  title.textContent = entry.title;

  const summary = document.createElement("p");
  summary.textContent = entry.summary;

  const tags = document.createElement("div");
  tags.className = "log-tags";
  for (const tag of entry.tags || []) {
    tags.append(createTag(tag));
  }

  article.append(time, title, summary, tags);
  return article;
}

export async function renderResearchLog() {
  if (!logRoot) return;

  try {
    const response = await fetch("data/research-log.json");
    if (!response.ok) {
      throw new Error(`Failed to load research log: ${response.status}`);
    }

    const data = await response.json();
    const entries = [...(data.entries || [])].sort((a, b) => b.date.localeCompare(a.date));

    logRoot.textContent = "";
    for (const entry of entries) {
      logRoot.append(createLogEntry(entry));
    }
  } catch (error) {
    logRoot.innerHTML = "";
    const fallback = document.createElement("p");
    fallback.className = "loading-text";
    fallback.textContent = "研究记录暂时无法载入。";
    logRoot.append(fallback);
    console.error(error);
  }
}

function formatNumber(value, digits = 1) {
  return new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node) node.textContent = value;
}

export function renderSolarEstimate(targetTempC) {
  const estimate = calculateSolarPanelArea(targetTempC);
  setText("#solar-panel-area", formatSolarResult(estimate.panelAreaM2));
  setText("#solar-heating-power", `${formatNumber(estimate.heatingPowerKW)} kW`);
  setText("#solar-total-energy", `${formatNumber(estimate.totalSolarEnergyKWh)} kWh`);
  setText("#solar-battery-loss", `${formatNumber(estimate.batteryLossEnergyKWh)} kWh`);
  setText("#solar-target-temp", `${formatNumber(estimate.targetTempC, 0)}°C`);
  return estimate;
}

export function initSolarCalculator() {
  if (typeof document === "undefined") return;

  const form = document.querySelector("#solar-calculator-form");
  const input = document.querySelector("#target-temperature");
  if (!form || !input) return;

  setText(
    "#solar-assumption-battery",
    `${Math.round(DEFAULT_SOLAR_ASSUMPTIONS.batteryRoundTripEfficiency * 100)}%`,
  );
  setText("#solar-assumption-area", `${DEFAULT_SOLAR_ASSUMPTIONS.roomFloorAreaM2} m²`);
  setText("#solar-assumption-sun", `${DEFAULT_SOLAR_ASSUMPTIONS.sunlightHours} h`);
  setText("#solar-assumption-storage", `${DEFAULT_SOLAR_ASSUMPTIONS.storageHours} h`);

  const update = () => {
    const estimate = renderSolarEstimate(input.value);
    input.setAttribute("aria-valuetext", `${estimate.targetTempC} 摄氏度`);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
  });

  input.addEventListener("input", update);
  update();
}

if (typeof document !== "undefined") {
  renderResearchLog();
  initSolarCalculator();
}
