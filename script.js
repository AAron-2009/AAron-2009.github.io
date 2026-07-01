import {
  ENVIRONMENT_PRESETS,
  calculateLunarFarmEnergy,
  formatSolarResult,
} from "./solar-calculator.js?v=lunar-energy-1";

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
  for (const tag of entry.tags || []) tags.append(createTag(tag));

  article.append(time, title, summary, tags);
  return article;
}

export async function renderResearchLog() {
  if (!logRoot) return;

  try {
    const response = await fetch("data/research-log.json");
    if (!response.ok) throw new Error(`Failed to load research log: ${response.status}`);

    const data = await response.json();
    const entries = [...(data.entries || [])].sort((a, b) => b.date.localeCompare(a.date));
    logRoot.textContent = "";
    for (const entry of entries) logRoot.append(createLogEntry(entry));
  } catch (error) {
    logRoot.innerHTML = "";
    const fallback = document.createElement("p");
    fallback.className = "loading-text";
    fallback.textContent = "研究记录暂时无法载入。";
    logRoot.append(fallback);
    console.error(error);
  }
}

function formatNumber(value) {
  return new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(value);
}

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node) node.textContent = value;
}

function readFormInputs(form) {
  const values = {};
  const formData = new FormData(form);
  for (const [name, value] of formData.entries()) {
    if (name !== "environmentMode") values[name] = value;
  }
  return values;
}

function renderLoadBreakdown(items) {
  const root = document.querySelector("#load-breakdown");
  if (!root) return;
  root.textContent = "";

  for (const item of items) {
    const row = document.createElement("div");
    row.className = `load-row load-row-${item.key}`;

    const heading = document.createElement("div");
    heading.className = "load-row-heading";
    const name = document.createElement("strong");
    name.textContent = item.label;
    const value = document.createElement("span");
    value.textContent = `${formatNumber(item.energyKWh)} kWh/day · ${formatNumber(item.percentage)}%`;
    heading.append(name, value);

    const track = document.createElement("div");
    track.className = "load-bar-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", `${item.label}负载占比`);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", item.percentage.toFixed(1));
    const bar = document.createElement("span");
    bar.className = "load-bar-value";
    bar.style.width = `${Math.min(100, Math.max(0, item.percentage))}%`;
    track.append(bar);

    row.append(heading, track);
    root.append(row);
  }
}

function renderEmsStatus(estimate) {
  const status = document.querySelector("#ems-status");
  if (status) {
    status.dataset.level = estimate.systemStatus.level;
    const message = status.querySelector("strong");
    if (message) message.textContent = estimate.systemStatus.message;
  }

  const savingAdvice = document.querySelector("#saving-mode-advice");
  if (!savingAdvice) return;
  const isHighPressure = estimate.systemStatus.level === "high";
  savingAdvice.hidden = !isHighPressure;
  savingAdvice.textContent = isHighPressure
    ? "建议进入节能模式：植物光照从16h降至12h，水泵改为间歇运行，暂停非关键机器人任务。"
    : "";
}

export function renderLunarFarmEstimate(inputs) {
  const estimate = calculateLunarFarmEnergy(inputs);
  setText("#solar-panel-area", formatSolarResult(estimate.pvArea));
  setText("#daily-load", formatNumber(estimate.dailyLoadKWh));
  setText("#average-load", formatNumber(estimate.averageLoadKW));
  setText("#thermal-load", formatNumber(estimate.thermalPowerKW));
  setText("#thermal-energy", formatNumber(estimate.thermalEnergyKWh));
  setText("#lighting-energy", formatNumber(estimate.lightingEnergyKWh));
  setText("#water-energy", formatNumber(estimate.waterEnergyKWh));
  setText("#air-co2-energy", formatNumber(estimate.airEnergyKWh + estimate.co2EnergyKWh));
  setText("#oxygen-energy", formatNumber(estimate.oxygenEnergyKWh));
  setText("#battery-capacity", formatNumber(estimate.requiredBatteryCapacityKWh));
  setText("#solar-system-efficiency", `${formatNumber(estimate.systemSolarEfficiency * 100)}%`);
  renderLoadBreakdown(estimate.loadBreakdown);
  renderEmsStatus(estimate);
  return estimate;
}

function applyEnvironmentPreset(form, mode) {
  const preset = ENVIRONMENT_PRESETS[mode];
  if (!preset) return;
  for (const [name, value] of Object.entries(preset)) {
    const input = form.elements.namedItem(name);
    if (input) input.value = String(value);
  }
}

function syncNormalizedValues(form, estimate) {
  for (const element of form.elements) {
    if (element instanceof HTMLInputElement && element.name in estimate) {
      element.value = String(estimate[element.name]);
    }
  }
}

export function initLunarFarmCalculator() {
  if (typeof document === "undefined") return;
  const form = document.querySelector("#lunar-energy-form");
  const modeSelect = document.querySelector("#environment-mode");
  if (!form || !modeSelect) return;

  const update = ({ syncFields = false } = {}) => {
    const estimate = renderLunarFarmEstimate(readFormInputs(form));
    if (syncFields) syncNormalizedValues(form, estimate);
    return estimate;
  };

  modeSelect.addEventListener("change", () => {
    applyEnvironmentPreset(form, modeSelect.value);
    update({ syncFields: true });
  });

  form.addEventListener("input", (event) => {
    if (
      event.target !== modeSelect &&
      ["T_outside", "sunHours", "angleEfficiency", "dustLoss"].includes(event.target.name) &&
      modeSelect.value !== "custom"
    ) {
      modeSelect.value = "custom";
    }
    update();
  });

  form.addEventListener("change", () => update({ syncFields: true }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update({ syncFields: true });
  });

  update({ syncFields: true });
}

// 保留旧初始化名称，兼容已有页面集成代码。
export const initSolarCalculator = initLunarFarmCalculator;

if (typeof document !== "undefined") {
  renderResearchLog();
  initLunarFarmCalculator();
}
