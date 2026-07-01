# Lunar Farm System Detail Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add six image-led, admissions-friendly system detail pages and connect every homepage system card to its corresponding page.

**Architecture:** Keep the site fully static for GitHub Pages. Each system receives an independent HTML page under `systems/`, all pages share `system-details.css`, and images live under `assets/systems/`. A Node smoke test defines the page contract and verifies links, required sections, image files, and relative paths.

**Tech Stack:** HTML5, CSS3, Node.js built-in test assertions, GitHub Pages, AI-generated raster images.

---

## File Map

- Modify `index.html`: turn the six module cards into links.
- Modify `styles.css`: add linked-card focus, hover, call-to-action, and mobile states.
- Create `system-details.css`: shared layout and responsive styles for all system pages.
- Create `systems/crops.html`: crop production narrative.
- Create `systems/water.html`: water recovery narrative.
- Create `systems/lighting.html`: spectral lighting narrative.
- Create `systems/thermal.html`: thermal control narrative.
- Create `systems/energy.html`: electrical microgrid narrative.
- Create `systems/ems.html`: EMS scheduling narrative.
- Create `assets/systems/crops.png`, `water.png`, `lighting.png`, `thermal.png`, `energy.png`, `ems.png`: six system-specific hero images.
- Create `tests/system-pages.test.mjs`: static contract and broken-path checks.
- Modify `tests/site-smoke.test.mjs`: retain the homepage regression checks and add the system stylesheet.
- Modify `README.md`: document the six new public routes.

### Task 1: Define the six-page contract

**Files:**
- Create: `tests/system-pages.test.mjs`

- [ ] **Step 1: Write the failing test**

Create a table for `crops`, `water`, `lighting`, `thermal`, `energy`, and `ems`. For every entry, assert that its page and image exist, that the homepage links to `systems/<id>.html`, and that the page contains the following stable markers:

```js
const requiredSections = [
  'data-section="mission"',
  'data-section="process"',
  'data-section="equipment"',
  'data-section="metrics"',
  'data-section="next"',
];

assert.match(page, /href="\.\.\/index\.html#systems"/);
assert.match(page, /href="\.\.\/system-details\.css"/);
assert.match(page, new RegExp(`src="\\.\\.\/assets\/systems\/${system.id}\\.png"`));
assert.doesNotMatch(page, /TBD|TODO|正在建设/);
```

Also extract every local `href` and `src` from the six pages, ignore fragment-only links, query strings, and external URLs, resolve the remaining paths from each page, and assert that each target exists.

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
node tests/system-pages.test.mjs
```

Expected: FAIL because `systems/crops.html` and the system images do not exist.

- [ ] **Step 3: Commit the failing contract**

```powershell
git add tests/system-pages.test.mjs
git commit -m "Test lunar farm system detail pages"
```

### Task 2: Produce six directly relevant visual assets

**Files:**
- Create: `assets/systems/crops.png`
- Create: `assets/systems/water.png`
- Create: `assets/systems/lighting.png`
- Create: `assets/systems/thermal.png`
- Create: `assets/systems/energy.png`
- Create: `assets/systems/ems.png`

- [ ] **Step 1: Generate the images**

Use a consistent realistic lunar research-base art direction, 16:9 landscape composition, readable midtones, no labels or text, and one clearly visible subject per image:

```text
crops: leafy vegetables and legumes growing in stacked hydroponic racks inside a sealed lunar greenhouse, Moon visible through a shielded window
water: stainless water-recovery equipment, transparent inspection tubes, condensation collection and blue-lit purification modules inside a lunar habitat
lighting: red, blue and neutral-white LED arrays illuminating separate crop zones with visible healthy leaf structure
thermal: heat pipes, insulated fluid loops, phase-change storage tanks and an exterior radiator connected to a lunar habitat
energy: solar panel field, battery containers, fuel-cell module and protected power distribution hardware on the lunar surface
ems: mission-control style operations room showing a lunar farm digital twin, power, water, oxygen and thermal status on multiple displays
```

- [ ] **Step 2: Verify image dimensions and readability**

Confirm all six images are non-empty raster files, have a landscape aspect ratio, and are at least 1200 pixels wide. Inspect them visually and reject images containing garbled text, unrelated Earth settings, or unclear primary subjects.

- [ ] **Step 3: Run the contract test and confirm the next expected failure**

Run `node tests/system-pages.test.mjs`.

Expected: FAIL because the HTML detail pages are still missing. This confirms the image existence checks now pass.

- [ ] **Step 4: Commit the image set**

```powershell
git add assets/systems
git commit -m "Add lunar farm system visuals"
```

### Task 3: Build the shared detail-page experience

**Files:**
- Create: `system-details.css`
- Create: `systems/crops.html`
- Create: `systems/water.html`
- Create: `systems/lighting.html`
- Create: `systems/thermal.html`
- Create: `systems/energy.html`
- Create: `systems/ems.html`

- [ ] **Step 1: Create the shared stylesheet**

Implement these stable layout classes in `system-details.css`:

```css
.system-page { --accent: #72d36f; }
.system-header { position: sticky; top: 0; z-index: 10; }
.system-hero { display: grid; grid-template-columns: minmax(0, .86fr) minmax(420px, 1.14fr); }
.system-hero img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.system-section { border-top: 1px solid var(--line); padding: 72px 0; }
.process-grid, .equipment-grid, .metric-grid { display: grid; gap: 14px; }
.process-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.equipment-grid, .metric-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
@media (max-width: 760px) {
  .system-hero, .process-grid, .equipment-grid, .metric-grid { grid-template-columns: 1fr; }
}
```

Add visible keyboard focus, high-contrast text, fixed image proportions, non-overlapping navigation, and six page modifiers: `system-crops`, `system-water`, `system-lighting`, `system-thermal`, `system-energy`, and `system-ems`.

- [ ] **Step 2: Create the six semantic pages**

Each page must include:

```html
<link rel="stylesheet" href="../styles.css">
<link rel="stylesheet" href="../system-details.css">
<body class="system-page system-crops">
  <header class="system-header">...</header>
  <main>
    <section class="system-hero">...</section>
    <section class="system-section" data-section="mission">...</section>
    <section class="system-section" data-section="process">...</section>
    <section class="system-section" data-section="equipment">...</section>
    <section class="system-section" data-section="metrics">...</section>
    <section class="system-section" data-section="next">...</section>
  </main>
</body>
```

Use concise Chinese copy aimed at an admissions reader. Give each page a one-sentence research proposition, three or four process stages, three equipment explanations, three measurable targets, and two unresolved research questions. Use these target metrics:

- Crops: five crop groups, 16-hour standard light period, continuous CO2/O2 monitoring.
- Water: 90–95% recovery target, conductivity and pH monitoring, multi-stage treatment.
- Lighting: red/blue/white channels, crop-zone dimming, L2 adjustable electrical load.
- Thermal: 18–24°C crop-zone range, liquid-loop transfer, passive heat-storage buffer.
- Energy: solar primary supply, 85% battery round-trip assumption, L0–L3 loads.
- EMS: 60-second rolling forecast concept, four priority levels, daytime/night/long-shadow modes.

Link the pages in a closed sequence: crops → water → lighting → thermal → energy → ems → crops. Every page also links to `../index.html#systems`.

- [ ] **Step 3: Run the page contract test and verify GREEN**

Run `node tests/system-pages.test.mjs`.

Expected: PASS with six pages, six images, all required sections, and no broken local paths.

- [ ] **Step 4: Commit the detail pages**

```powershell
git add system-details.css systems
git commit -m "Build lunar farm system detail pages"
```

### Task 4: Connect the homepage

**Files:**
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `tests/site-smoke.test.mjs`

- [ ] **Step 1: Extend the homepage smoke test**

For each system, require the exact route and the visible call to action:

```js
assert.match(html, /href="systems\/crops\.html"/);
assert.match(html, /href="systems\/water\.html"/);
assert.match(html, /href="systems\/lighting\.html"/);
assert.match(html, /href="systems\/thermal\.html"/);
assert.match(html, /href="systems\/energy\.html"/);
assert.match(html, /href="systems\/ems\.html"/);
assert.match(html, /查看系统/);
```

- [ ] **Step 2: Run the smoke test and verify RED**

Run `node tests/site-smoke.test.mjs`.

Expected: FAIL because homepage card links do not exist yet.

- [ ] **Step 3: Convert each card into a link**

Replace each module `<article>` with an anchor preserving `module-card` and `data-module`, then add:

```html
<span class="module-link">查看系统 <span aria-hidden="true">→</span></span>
```

Keep the existing number, heading, and paragraph text. Add `aria-label` only when the visible card text does not already identify the destination.

- [ ] **Step 4: Add linked-card interaction states**

In `styles.css`, add a stable flex layout and visible interaction feedback:

```css
.module-card { display: flex; flex-direction: column; }
.module-card:focus-visible { outline: 3px solid var(--cyan); outline-offset: 3px; }
.module-card:hover { border-color: rgba(92, 200, 242, .58); transform: translateY(-3px); }
.module-link { margin-top: auto; padding-top: 22px; color: var(--cyan); font-weight: 700; }
```

Respect reduced-motion preferences by disabling transforms inside `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 5: Run both tests and verify GREEN**

Run:

```powershell
node tests/system-pages.test.mjs
node tests/site-smoke.test.mjs
node tests/solar-calculator.test.mjs
```

Expected: all three commands exit successfully.

- [ ] **Step 6: Commit the homepage links**

```powershell
git add index.html styles.css tests/site-smoke.test.mjs
git commit -m "Link homepage to system research pages"
```

### Task 5: Document, inspect, and publish

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Document the routes**

Add a “系统详情页” section listing the six paths and state that pages share `system-details.css` and images under `assets/systems/`.

- [ ] **Step 2: Run full automated verification**

Run all three test commands from Task 4. Confirm zero assertion failures and no warnings caused by missing files.

- [ ] **Step 3: Inspect in the browser**

At desktop and mobile widths, verify:

- all six homepage cards navigate correctly;
- hero images load and remain 16:9;
- Chinese text has no garbled characters;
- process, equipment, and metrics grids collapse without horizontal scrolling;
- previous, next, and home links work;
- focus outlines are visible and no content overlaps.

- [ ] **Step 4: Commit documentation**

```powershell
git add README.md
git commit -m "Document system detail routes"
```

- [ ] **Step 5: Push and verify GitHub Pages**

Push `main` to `origin`, wait for the Pages build to report success, then request each of these public URLs and confirm HTTP 200:

```text
https://aaron-2009.github.io/systems/crops.html
https://aaron-2009.github.io/systems/water.html
https://aaron-2009.github.io/systems/lighting.html
https://aaron-2009.github.io/systems/thermal.html
https://aaron-2009.github.io/systems/energy.html
https://aaron-2009.github.io/systems/ems.html
```
