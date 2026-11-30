import {
  DOM_CODE_TO_SCANCODE,
  KEYCAP_STYLES,
  PRESETS,
  THEMES,
  buildLayoutConfig,
  buildPackedAtlas,
  cleanObsConfig,
  composeFrame,
  contrastRatio,
  normalizeHex,
  packPresetFamily,
  resolveKeyStyle,
  resolvePreset,
  syncReleaseTrails,
} from "./dawnstreamkit-engine.js";
import {
  GAME_PRESETS,
  STARTER_TEMPLATES,
  createProfileId,
  exportProfilePayload,
  loadProfileStore,
  parseImportedProfile,
  sanitizeProfileData,
  saveProfileStore,
  slugifyProfileName,
} from "./profile-store.js";
import { buildZip } from "./zip-builder.js";

const WHEEL_HOLD_MS = 150;
const STORAGE_SCHEME_KEY = "dawnstreamkit-color-scheme";
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const COLOR_FIELDS = [
  { key: "keySurface", label: "Key Surface" },
  { key: "keyText", label: "Idle Text" },
  { key: "accent", label: "Active Accent" },
  { key: "pressedText", label: "Active Text" },
  { key: "border", label: "Border" },
];

const state = {
  activeProfileId: null,
  preset: PRESETS[0],
  zones: { ...PRESETS[0].defaultZones },
  hiddenKeys: new Set(),
  customLabels: {},
  customColors: {},
  customizeMode: false,
  selectedKeyId: null,
  hoveredKeyId: null,
  themeId: "obsidian",
  keyStyle: "sculpted",
  colors: {
    keySurface: THEMES.obsidian.keySurface,
    keyText: THEMES.obsidian.keyText,
    accent: THEMES.obsidian.accent,
    pressedText: THEMES.obsidian.pressedText,
    border: THEMES.obsidian.border,
  },
  radius: 10,
  opacity: 100,
  pressDepth: 1,
  trailMs: 90,
  sens: 20,
  deadzone: 1,
  decay: 110,
  view: "overlay",
  backdrop: "dark",
  simulating: false,
  bridgeMode: "loading",
  isAdmin: false,
  bridgePort: 16899,
};

const inputState = {
  keys: new Set(),
  mouse: new Set(),
  keyTrails: new Map(),
  mouseTrails: new Map(),
  wheelDir: null,
  wheelSeq: 0,
  wheelTime: 0,
  wheelActive: false,
  pendingDx: 0,
  pendingDy: 0,
  dotX: 0,
  dotY: 0,
};

const els = {
  modeBadge: document.getElementById("modeBadge"),
  modeLabel: document.getElementById("modeLabel"),
  stageDimsBadge: document.getElementById("stageDimsBadge"),
  stageBox: document.getElementById("stageBox"),
  stageState: document.getElementById("stageState"),
  stageCanvas: document.getElementById("stageCanvas"),
  atlasCanvas: document.getElementById("atlasPreviewCanvas"),
  customizeBtn: document.getElementById("customizeBtn"),
  simBtn: document.getElementById("simBtn"),
  keyEditorBar: document.getElementById("keyEditorBar"),
  selectedKeyChip: document.getElementById("selectedKeyChip"),
  keyLabelInput: document.getElementById("keyLabelInput"),
  keyColorPicker: document.getElementById("keyColorPicker"),
  clearKeyColorBtn: document.getElementById("clearKeyColorBtn"),
  toggleHideKeyBtn: document.getElementById("toggleHideKeyBtn"),
  resetCustomKeysBtn: document.getElementById("resetCustomKeysBtn"),
  presetList: document.getElementById("presetList"),
  zonesCard: document.getElementById("zonesCard"),
  zoneFn: document.getElementById("zoneFn"),
  zoneNav: document.getElementById("zoneNav"),
  zoneNum: document.getElementById("zoneNum"),
  zoneMouse: document.getElementById("zoneMouse"),
  themeGrid: document.getElementById("themeGrid"),
  keyStyleGrid: document.getElementById("keyStyleGrid"),
  colorGrid: document.getElementById("colorGrid"),
  resetThemeBtn: document.getElementById("resetThemeBtn"),
  idleContrastChip: document.getElementById("idleContrastChip"),
  activeContrastChip: document.getElementById("activeContrastChip"),
  radiusRange: document.getElementById("radiusRange"),
  opacityRange: document.getElementById("opacityRange"),
  depthRange: document.getElementById("depthRange"),
  trailRange: document.getElementById("trailRange"),
  sensRange: document.getElementById("sensRange"),
  deadRange: document.getElementById("deadRange"),
  decayRange: document.getElementById("decayRange"),
  radiusOut: document.getElementById("radiusOut"),
  opacityOut: document.getElementById("opacityOut"),
  depthOut: document.getElementById("depthOut"),
  trailOut: document.getElementById("trailOut"),
  sensOut: document.getElementById("sensOut"),
  deadOut: document.getElementById("deadOut"),
  decayOut: document.getElementById("decayOut"),
  quickProfileSelect: document.getElementById("quickProfileSelect"),
  saveStateLabel: document.getElementById("saveStateLabel"),
  profileList: document.getElementById("profileList"),
  profileNameInput: document.getElementById("profileNameInput"),
  renameProfileBtn: document.getElementById("renameProfileBtn"),
  newProfileBtn: document.getElementById("newProfileBtn"),
  duplicateProfileBtn: document.getElementById("duplicateProfileBtn"),
  deleteProfileBtn: document.getElementById("deleteProfileBtn"),
  exportProfileBtn: document.getElementById("exportProfileBtn"),
  importProfileBtn: document.getElementById("importProfileBtn"),
  importProfileFile: document.getElementById("importProfileFile"),
  browseGamePresetsBtn: document.getElementById("browseGamePresetsBtn"),
  gamePresetsSection: document.getElementById("gamePresetsSection"),
  gamePresetsGrid: document.getElementById("gamePresetsGrid"),
  starterTemplates: document.getElementById("starterTemplates"),
  browserUrl: document.getElementById("browserUrl"),
  copyUrlBtn: document.getElementById("copyUrlBtn"),
  standaloneLink: document.getElementById("standaloneLink"),
  metaWidth: document.getElementById("metaWidth"),
  metaHeight: document.getElementById("metaHeight"),
  privChip: document.getElementById("privChip"),
  bridgeNote: document.getElementById("bridgeNote"),
  downloadZipBtn: document.getElementById("downloadZipBtn"),
  downloadPngBtn: document.getElementById("downloadPngBtn"),
  downloadJsonBtn: document.getElementById("downloadJsonBtn"),
  statusFeedback: document.getElementById("statusFeedback"),
};

const stageCtx = els.stageCanvas.getContext("2d", { alpha: true });
let profileStore = { activeId: null, profiles: [] };
let autoSaveTimer = null;
let deleteArmed = false;
let deleteArmTimer = null;
let builtLayout = null;
let atlasBuffer = null;
let dirty = true;
let lastTs = performance.now();
let lastPtr = null;
let simTimer = null;
let simStep = 0;

function announce(msg) {
  els.statusFeedback.textContent = msg;
}

function clamp(v, min, max) {
  return v < min ? min : (v > max ? max : v);
}

// --- Studio Color Scheme Toggle ---

function getStoredScheme() {
  try {
    const val = localStorage.getItem(STORAGE_SCHEME_KEY);
    return val === "light" || val === "dark" ? val : "system";
  } catch {
    return "system";
  }
}

function applyScheme(scheme, persist = true) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const resolved = scheme === "light" || scheme === "dark" ? scheme : "light dark";
  if (meta) meta.content = resolved;

  if (persist) {
    try {
      if (scheme === "system") {
        localStorage.removeItem(STORAGE_SCHEME_KEY);
      } else {
        localStorage.setItem(STORAGE_SCHEME_KEY, scheme);
      }
    } catch {
      // ignore storage failures
    }
  }

  for (const btn of document.querySelectorAll(".seg-btn[data-scheme]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.scheme === scheme));
  }
}

function initColorScheme() {
  applyScheme(getStoredScheme(), false);
  for (const btn of document.querySelectorAll(".seg-btn[data-scheme]")) {
    btn.addEventListener("click", () => applyScheme(btn.dataset.scheme, true));
  }
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_SCHEME_KEY) applyScheme(getStoredScheme(), false);
  });
}

// --- Profiles & Auto-Save ---

function getActiveProfile() {
  return (
    profileStore.profiles.find((p) => p.id === state.activeProfileId) ||
    profileStore.profiles[0] ||
    null
  );
}

function snapshotCurrentProfile(nameOverride = null) {
  const current = getActiveProfile();
  const id = current ? current.id : createProfileId();
  const name = nameOverride || (current ? current.name : "Default Studio");
  return sanitizeProfileData(
    {
      id,
      name,
      preset: state.preset.filename,
      zones: { ...state.zones },
      hiddenKeys: Array.from(state.hiddenKeys),
      customLabels: { ...state.customLabels },
      customColors: { ...state.customColors },
      themeId: state.themeId,
      colors: { ...state.colors },
      keyStyle: state.keyStyle,
      radius: state.radius,
      opacity: state.opacity,
      pressDepth: state.pressDepth,
      trailMs: state.trailMs,
      sens: state.sens,
      deadzone: state.deadzone,
      decay: state.decay,
      updatedAt: new Date().toISOString(),
    },
    name
  );
}

function commitActiveProfileSnapshot() {
  const snap = snapshotCurrentProfile();
  const idx = profileStore.profiles.findIndex((p) => p.id === snap.id);
  if (idx >= 0) {
    profileStore.profiles[idx] = snap;
  } else {
    profileStore.profiles.push(snap);
  }
  profileStore.activeId = snap.id;
  const saved = saveProfileStore(profileStore);
  if (els.saveStateLabel) {
    els.saveStateLabel.textContent = saved ? "Auto-saved" : "Local only";
  }
  renderProfileControls();
}

function scheduleAutoSave() {
  if (autoSaveTimer) clearTimeout(autoSaveTimer);
  if (els.saveStateLabel) els.saveStateLabel.textContent = "Saving...";
  autoSaveTimer = setTimeout(() => {
    autoSaveTimer = null;
    commitActiveProfileSnapshot();
  }, 180);
}

function flushAutoSave() {
  if (autoSaveTimer) {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = null;
  }
  commitActiveProfileSnapshot();
}

function disarmDeleteConfirm() {
  if (deleteArmTimer) {
    clearTimeout(deleteArmTimer);
    deleteArmTimer = null;
  }
  deleteArmed = false;
  if (els.deleteProfileBtn) {
    els.deleteProfileBtn.textContent = "Delete";
    els.deleteProfileBtn.classList.remove("btn-danger-armed");
  }
}

function applyProfileToState(profile) {
  const clean = sanitizeProfileData(profile);
  state.activeProfileId = clean.id;
  profileStore.activeId = clean.id;
  state.preset = resolvePreset(clean.preset);
  state.zones = { ...clean.zones };
  state.hiddenKeys = new Set(clean.hiddenKeys);
  state.customLabels = { ...clean.customLabels };
  state.customColors = { ...clean.customColors };
  state.selectedKeyId = null;
  state.hoveredKeyId = null;
  state.themeId = clean.themeId;
  state.colors = { ...clean.colors };
  state.keyStyle = resolveKeyStyle(clean.keyStyle);
  state.radius = clean.radius;
  state.opacity = clean.opacity;
  state.pressDepth = clean.pressDepth;
  state.trailMs = clean.trailMs;
  state.sens = clean.sens;
  state.deadzone = clean.deadzone;
  state.decay = clean.decay;

  syncAllUiFromState();
  rebuildLayoutAndAtlas();
  renderProfileControls();
}

function syncAllUiFromState() {
  for (const b of els.presetList.querySelectorAll(".preset-card")) {
    b.setAttribute("aria-pressed", String(b.dataset.file === state.preset.filename));
  }
  for (const b of els.themeGrid.querySelectorAll(".theme-btn")) {
    b.setAttribute("aria-pressed", String(b.dataset.theme === state.themeId));
  }
  for (const b of els.keyStyleGrid.querySelectorAll(".style-btn")) {
    b.setAttribute("aria-pressed", String(b.dataset.style === state.keyStyle));
  }
  syncColorInputs();

  const sliderValues = [
    [els.radiusRange, els.radiusOut, state.radius, `${state.radius} px`],
    [els.opacityRange, els.opacityOut, state.opacity, `${state.opacity}%`],
    [els.depthRange, els.depthOut, state.pressDepth, `${state.pressDepth} px`],
    [els.trailRange, els.trailOut, state.trailMs, `${state.trailMs} ms`],
    [els.sensRange, els.sensOut, state.sens, `${state.sens}`],
    [els.deadRange, els.deadOut, state.deadzone, `${state.deadzone}`],
    [els.decayRange, els.decayOut, state.decay, `${state.decay} ms`],
  ];
  for (const [input, out, raw, text] of sliderValues) {
    input.value = String(raw);
    out.textContent = text;
    syncRangeProgress(input, text);
  }
}

function renderProfileControls() {
  const active = getActiveProfile();
  els.quickProfileSelect.innerHTML = "";
  els.profileList.innerHTML = "";

  for (const p of profileStore.profiles) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    opt.selected = Boolean(active && p.id === active.id);
    els.quickProfileSelect.appendChild(opt);

    const row = document.createElement("button");
    row.type = "button";
    row.className = "profile-row";
    row.dataset.profileId = p.id;
    row.setAttribute("aria-pressed", String(Boolean(active && p.id === active.id)));

    const nameSpan = document.createElement("span");
    nameSpan.className = "profile-row-name";
    nameSpan.textContent = p.name;

    const metaSpan = document.createElement("span");
    metaSpan.className = "profile-row-meta";
    const presetMeta = resolvePreset(p.preset);
    metaSpan.textContent = `${presetMeta.alias} · ${resolveKeyStyle(p.keyStyle)}`;

    row.append(nameSpan, metaSpan);
    row.addEventListener("click", () => {
      if (state.activeProfileId === p.id) return;
      flushAutoSave();
      disarmDeleteConfirm();
      const target = profileStore.profiles.find((item) => item.id === p.id);
      if (target) {
        applyProfileToState(target);
        saveProfileStore(profileStore);
        announce(`Switched to profile "${target.name}".`);
      }
    });
    els.profileList.appendChild(row);
  }

  if (active) {
    els.profileNameInput.value = active.name;
  }
  els.deleteProfileBtn.disabled = profileStore.profiles.length <= 1;
}

function makeUniqueProfileName(baseName) {
  const existing = new Set(profileStore.profiles.map((p) => p.name.toLowerCase()));
  const cleanBase = String(baseName || "Preset").trim().slice(0, 32);
  if (!existing.has(cleanBase.toLowerCase())) return cleanBase;
  for (let i = 2; i < 100; i += 1) {
    const suffix = ` ${i}`;
    const candidate = `${cleanBase.slice(0, 32 - suffix.length)}${suffix}`;
    if (!existing.has(candidate.toLowerCase())) return candidate;
  }
  return cleanBase;
}

function renderGamePresets() {
  if (!els.gamePresetsGrid) return;
  els.gamePresetsGrid.innerHTML = "";
  for (const gp of GAME_PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "game-preset-btn";
    btn.dataset.gameId = gp.id;
    const dots = (gp.swatches || [])
      .map((hex) => `<span class="gp-dot" style="background:${hex}"></span>`)
      .join("");
    btn.innerHTML =
      `<div class="gp-head">` +
      `<span class="gp-name">${gp.name}</span>` +
      `<span class="gp-cat">${gp.category}</span>` +
      `</div>` +
      `<span class="gp-meta">${gp.summary}</span>` +
      `<span class="gp-swatches" aria-hidden="true">${dots}</span>`;
    btn.addEventListener("click", () => {
      flushAutoSave();
      disarmDeleteConfirm();
      const targetName = makeUniqueProfileName(gp.name);
      const created = sanitizeProfileData(
        { id: createProfileId(), name: targetName, ...gp.data },
        targetName
      );
      profileStore.profiles.push(created);
      profileStore.activeId = created.id;
      applyProfileToState(created);
      saveProfileStore(profileStore);
      if (state.view === "atlas") {
        state.view = "overlay";
        updateViewMode();
      }
      announce(`Loaded ${gp.name} preset as profile "${created.name}".`);
    });
    els.gamePresetsGrid.appendChild(btn);
  }
}

function renderStarterTemplates() {
  els.starterTemplates.innerHTML = "";
  for (const tpl of STARTER_TEMPLATES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "template-btn";
    btn.dataset.templateId = tpl.id;
    btn.innerHTML =
      `<span class="t-name">${tpl.name}</span>` +
      `<span class="t-meta">${tpl.summary}</span>`;
    btn.addEventListener("click", () => {
      flushAutoSave();
      disarmDeleteConfirm();
      const created = sanitizeProfileData(
        { id: createProfileId(), name: tpl.name, ...tpl.data },
        tpl.name
      );
      profileStore.profiles.push(created);
      profileStore.activeId = created.id;
      applyProfileToState(created);
      saveProfileStore(profileStore);
      announce(`Created profile "${created.name}" from template.`);
    });
    els.starterTemplates.appendChild(btn);
  }
}

// --- Layout, Packing & URL Sync ---

function currentThemeConfig() {
  return {
    theme: state.themeId,
    keyStyle: state.keyStyle,
    ...state.colors,
    radius: state.radius,
    opacity: state.opacity / 100,
  };
}

function customOptions() {
  return {
    zones: state.preset.isFullFamily ? state.zones : undefined,
    hiddenKeys: state.hiddenKeys,
    customLabels: state.customLabels,
    customColors: state.customColors,
  };
}

function rebuildLayoutAndAtlas() {
  builtLayout = buildLayoutConfig(state.preset, customOptions());
  const cfg = builtLayout.config;

  els.stageCanvas.width = cfg.overlay_width;
  els.stageCanvas.height = cfg.overlay_height;
  els.stageCanvas.style.width = `${cfg.overlay_width}px`;
  els.stageCanvas.style.height = "auto";
  els.metaWidth.textContent = String(cfg.overlay_width);
  els.metaHeight.textContent = String(cfg.overlay_height);
  if (els.stageDimsBadge) {
    els.stageDimsBadge.textContent = `${cfg.overlay_width} x ${cfg.overlay_height} px`;
  }

  atlasBuffer = buildPackedAtlas(cfg, currentThemeConfig(), els.atlasCanvas);
  dirty = true;
  updateContrastReadout();
  syncZonesUI();
  syncSelectedKeyBar();
  refreshUrls();
}

function updateContrastReadout() {
  const idleR = contrastRatio(state.colors.keySurface, state.colors.keyText);
  const activeR = contrastRatio(state.colors.accent, state.colors.pressedText);
  const fmt = (r) => `${r.toFixed(1)}:1 (${r >= 4.5 ? "AA" : "Low"})`;
  els.idleContrastChip.innerHTML = `Idle Text Contrast: <strong>${fmt(idleR)}</strong>`;
  els.activeContrastChip.innerHTML = `Active Text Contrast: <strong>${fmt(activeR)}</strong>`;
  els.idleContrastChip.dataset.level = idleR >= 4.5 ? "aa" : "low";
  els.activeContrastChip.dataset.level = activeR >= 4.5 ? "aa" : "low";
}

function syncZonesUI() {
  const isFull = state.preset.isFullFamily;
  els.zonesCard.hidden = !isFull;
  if (!isFull) return;
  els.zoneFn.checked = Boolean(state.zones.fn);
  els.zoneNav.checked = Boolean(state.zones.nav);
  els.zoneNum.checked = Boolean(state.zones.num);
  els.zoneMouse.checked = Boolean(state.zones.mouse);
}

function encodeCustomLabels() {
  const entries = [];
  for (const [k, v] of Object.entries(state.customLabels)) {
    const cleanVal = String(v).replace(/[,:]/g, "").trim();
    if (cleanVal) entries.push(`${k}:${cleanVal}`);
  }
  return entries.join(",");
}

function encodeCustomColors() {
  const entries = [];
  for (const key of Object.keys(state.customColors).sort()) {
    const hex = normalizeHex(state.customColors[key], "");
    if (hex) entries.push(`${key}:${hex.slice(1)}`);
  }
  return entries.join(",");
}

function buildOverlayQuery(forDemo) {
  const q = new URLSearchParams();
  q.set("layout", state.preset.filename);

  if (state.preset.isFullFamily) {
    const def = state.preset.defaultZones;
    const sameAsDefault =
      state.zones.fn === def.fn &&
      state.zones.nav === def.nav &&
      state.zones.num === def.num &&
      state.zones.mouse === def.mouse;
    if (!sameAsDefault) {
      const activeZones = ["fn", "nav", "num", "mouse"].filter((z) => state.zones[z]);
      q.set("zones", activeZones.join(","));
    }
  }

  if (state.hiddenKeys.size > 0) {
    q.set("hide", Array.from(state.hiddenKeys).sort().join(","));
  }

  const labelStr = encodeCustomLabels();
  if (labelStr) {
    q.set("labels", labelStr);
  }

  const colorStr = encodeCustomColors();
  if (colorStr) {
    q.set("colors", colorStr);
  }

  q.set("theme", state.themeId);
  if (state.keyStyle !== "sculpted") q.set("style", state.keyStyle);

  const base = THEMES[state.themeId];
  for (const field of COLOR_FIELDS) {
    if (state.colors[field.key] !== base[field.key]) {
      q.set(field.key, state.colors[field.key]);
    }
  }
  if (state.radius !== 10) q.set("radius", String(state.radius));
  if (state.opacity !== 100) q.set("opacity", String(state.opacity));
  if (state.pressDepth !== 1) q.set("depth", String(state.pressDepth));
  if (state.trailMs !== 90) q.set("trail", String(state.trailMs));
  if (state.sens !== 20) q.set("sens", String(state.sens));
  if (state.deadzone !== 1) q.set("deadzone", String(state.deadzone));
  if (state.decay !== 110) q.set("decay", String(state.decay));
  if (forDemo) q.set("demo", "1");
  return q.toString();
}

function refreshUrls() {
  const bridgeOrigin = state.bridgeMode === "bridge"
    ? window.location.origin
    : `http://127.0.0.1:${state.bridgePort}`;
  els.browserUrl.value = `${bridgeOrigin}/overlay.html?${buildOverlayQuery(false)}`;
  els.standaloneLink.href = `./overlay.html?${buildOverlayQuery(state.bridgeMode !== "bridge")}`;
}

function updateViewMode() {
  const isAtlas = state.view === "atlas";
  els.stageCanvas.hidden = isAtlas;
  els.atlasCanvas.hidden = !isAtlas;
  for (const btn of document.querySelectorAll(".seg-btn[data-view]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.view === state.view));
  }
  dirty = true;
}

function updateBackdrop(backdrop) {
  state.backdrop = backdrop;
  els.stageBox.dataset.backdrop = backdrop;
  for (const btn of document.querySelectorAll(".seg-btn[data-backdrop]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.backdrop === backdrop));
  }
}

// --- Interactive Key Customizer ---

function syncSelectedKeyBar() {
  els.keyEditorBar.hidden = !state.customizeMode;
  els.customizeBtn.setAttribute("aria-pressed", String(state.customizeMode));
  els.stageCanvas.dataset.customize = String(state.customizeMode);

  if (!state.customizeMode || !builtLayout) return;

  const ctrl = builtLayout.allControls.find((c) => c.id === state.selectedKeyId);
  if (!ctrl) {
    state.selectedKeyId = null;
    els.selectedKeyChip.textContent = "Click any key above to edit";
    els.keyLabelInput.value = "";
    els.keyLabelInput.disabled = true;
    els.keyColorPicker.value = state.colors.accent;
    els.keyColorPicker.disabled = true;
    els.clearKeyColorBtn.disabled = true;
    els.toggleHideKeyBtn.disabled = true;
    els.toggleHideKeyBtn.textContent = "Hide Key";
    return;
  }

  els.selectedKeyChip.textContent = `Key: ${ctrl.id.toUpperCase()}${ctrl.hidden ? " (Hidden)" : ""}`;
  els.keyLabelInput.disabled = false;
  els.keyLabelInput.value = state.customLabels[ctrl.id] ?? ctrl.label;
  els.keyColorPicker.disabled = false;
  els.keyColorPicker.value = state.customColors[ctrl.id] || state.colors.accent;
  els.clearKeyColorBtn.disabled = !state.customColors[ctrl.id];
  els.toggleHideKeyBtn.disabled = false;
  els.toggleHideKeyBtn.textContent = ctrl.hidden ? "Show Key" : "Hide Key";
}

function hitTestControl(e) {
  if (!state.customizeMode || !builtLayout) return null;
  const rect = els.stageCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;

  const scaleX = els.stageCanvas.width / rect.width;
  const scaleY = els.stageCanvas.height / rect.height;
  const cx = (e.clientX - rect.left) * scaleX;
  const cy = (e.clientY - rect.top) * scaleY;

  return (
    builtLayout.allControls.find(
      (c) => cx >= c.x && cx <= c.x + c.w && cy >= c.y && cy <= c.y + c.h
    ) || null
  );
}

function handleStageCanvasClick(e) {
  const hit = hitTestControl(e);
  if (!hit) return;

  state.selectedKeyId = hit.id;
  syncSelectedKeyBar();
  dirty = true;
}

function handleStageCanvasMove(e) {
  if (!state.customizeMode || !builtLayout) return;
  const hit = hitTestControl(e);
  const nextHover = hit ? hit.id : null;
  if (nextHover !== state.hoveredKeyId) {
    state.hoveredKeyId = nextHover;
    dirty = true;
  }
}

function handleStageCanvasLeave() {
  if (state.hoveredKeyId !== null) {
    state.hoveredKeyId = null;
    dirty = true;
  }
}

function drawCustomizeOverlay() {
  if (!state.customizeMode || !builtLayout) return;
  stageCtx.save();
  for (const ctrl of builtLayout.allControls) {
    if (ctrl.hidden) {
      stageCtx.setLineDash([4, 3]);
      stageCtx.strokeStyle = "rgba(148, 163, 184, 0.72)";
      stageCtx.lineWidth = 1.5;
      stageCtx.beginPath();
      stageCtx.roundRect(ctrl.x + 1, ctrl.y + 1, ctrl.w - 2, ctrl.h - 2, 6);
      stageCtx.stroke();
    }
    if (ctrl.id === state.hoveredKeyId && ctrl.id !== state.selectedKeyId) {
      stageCtx.setLineDash([]);
      stageCtx.strokeStyle = "rgba(245, 158, 11, 0.55)";
      stageCtx.lineWidth = 1.6;
      stageCtx.beginPath();
      stageCtx.roundRect(ctrl.x - 1, ctrl.y - 1, ctrl.w + 2, ctrl.h + 2, 7);
      stageCtx.stroke();
    }
    if (ctrl.id === state.selectedKeyId) {
      stageCtx.setLineDash([]);
      stageCtx.strokeStyle = "#F59E0B";
      stageCtx.lineWidth = 2.4;
      stageCtx.beginPath();
      stageCtx.roundRect(ctrl.x - 1.5, ctrl.y - 1.5, ctrl.w + 3, ctrl.h + 3, 8);
      stageCtx.stroke();
    }
  }
  stageCtx.restore();
}

// --- Preset, Theme, Keycap Style & Color UI ---

function renderPresetCards() {
  els.presetList.innerHTML = "";
  for (const p of PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-card";
    btn.dataset.file = p.filename;
    btn.setAttribute("aria-pressed", String(p.filename === state.preset.filename));
    btn.innerHTML =
      `<span class="p-title">${p.label}</span>` +
      `<span class="p-dims">${p.defaultDims}</span>`;
    btn.addEventListener("click", () => {
      state.preset = p;
      if (p.isFullFamily) {
        state.zones = { ...p.defaultZones };
      }
      state.selectedKeyId = null;
      state.hoveredKeyId = null;
      for (const b of els.presetList.querySelectorAll(".preset-card")) {
        b.setAttribute("aria-pressed", String(b.dataset.file === p.filename));
      }
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
    });
    els.presetList.appendChild(btn);
  }
}

function selectTheme(themeId) {
  const t = THEMES[themeId] || THEMES.obsidian;
  state.themeId = t.id;
  for (const f of COLOR_FIELDS) {
    state.colors[f.key] = t[f.key];
  }
  syncColorInputs();
  for (const b of els.themeGrid.querySelectorAll(".theme-btn")) {
    b.setAttribute("aria-pressed", String(b.dataset.theme === t.id));
  }
  rebuildLayoutAndAtlas();
  scheduleAutoSave();
}

function renderThemeButtons() {
  els.themeGrid.innerHTML = "";
  for (const t of Object.values(THEMES)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-btn";
    btn.dataset.theme = t.id;
    btn.setAttribute("aria-pressed", String(t.id === state.themeId));
    btn.innerHTML =
      `<span class="swatch-pair" aria-hidden="true">` +
      `<span style="background:${t.keySurface}"></span>` +
      `<span style="background:${t.accent}"></span>` +
      `</span><span>${t.name}</span>`;
    btn.addEventListener("click", () => selectTheme(t.id));
    els.themeGrid.appendChild(btn);
  }
}

function renderKeyStyleButtons() {
  els.keyStyleGrid.innerHTML = "";
  for (const st of KEYCAP_STYLES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "style-btn";
    btn.dataset.style = st.id;
    btn.setAttribute("aria-pressed", String(st.id === state.keyStyle));
    btn.innerHTML =
      `<span class="s-title">${st.label}</span>` +
      `<span class="s-desc">${st.desc}</span>`;
    btn.addEventListener("click", () => {
      state.keyStyle = st.id;
      for (const b of els.keyStyleGrid.querySelectorAll(".style-btn")) {
        b.setAttribute("aria-pressed", String(b.dataset.style === st.id));
      }
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
      announce(`Keycap style set to ${st.label}.`);
    });
    els.keyStyleGrid.appendChild(btn);
  }
}

function renderColorPickers() {
  els.colorGrid.innerHTML = "";
  for (const field of COLOR_FIELDS) {
    const wrap = document.createElement("div");
    wrap.className = "color-field";
    const pickerId = `picker-${field.key}`;
    const hexId = `hex-${field.key}`;

    const label = document.createElement("label");
    label.className = "field-label";
    label.htmlFor = pickerId;
    label.textContent = field.label;

    const row = document.createElement("div");
    row.className = "color-inputs";

    const picker = document.createElement("input");
    picker.type = "color";
    picker.id = pickerId;
    picker.value = state.colors[field.key];

    const hexInput = document.createElement("input");
    hexInput.type = "text";
    hexInput.id = hexId;
    hexInput.className = "hex-input";
    hexInput.maxLength = 7;
    hexInput.value = state.colors[field.key];
    hexInput.setAttribute("aria-label", `${field.label} hex code`);

    picker.addEventListener("input", () => {
      const hex = picker.value.toUpperCase();
      state.colors[field.key] = hex;
      hexInput.value = hex;
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
    });

    hexInput.addEventListener("change", () => {
      const normalized = normalizeHex(hexInput.value, state.colors[field.key]);
      state.colors[field.key] = normalized;
      hexInput.value = normalized;
      picker.value = normalized;
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
    });

    row.append(picker, hexInput);
    wrap.append(label, row);
    els.colorGrid.appendChild(wrap);
  }
}

function syncColorInputs() {
  for (const field of COLOR_FIELDS) {
    const picker = document.getElementById(`picker-${field.key}`);
    const hexInput = document.getElementById(`hex-${field.key}`);
    if (picker) picker.value = state.colors[field.key];
    if (hexInput) hexInput.value = state.colors[field.key];
  }
}

function syncRangeProgress(input, valueText = null) {
  const min = input.min || "0";
  const max = input.max || "100";
  input.style.setProperty("--attr-min", min);
  input.style.setProperty("--attr-max", max);
  input.style.setProperty("--control-value", input.value);
  if (valueText !== null) {
    input.setAttribute("aria-valuetext", valueText);
  }
}

function initSliders() {
  const bindings = [
    [els.radiusRange, els.radiusOut, (v) => { state.radius = v; rebuildLayoutAndAtlas(); return `${v} px`; }, (v) => `${v} px`],
    [els.opacityRange, els.opacityOut, (v) => { state.opacity = v; rebuildLayoutAndAtlas(); return `${v}%`; }, (v) => `${v}%`],
    [els.depthRange, els.depthOut, (v) => { state.pressDepth = v; dirty = true; refreshUrls(); return `${v} px`; }, (v) => `${v} px`],
    [els.trailRange, els.trailOut, (v) => { state.trailMs = v; dirty = true; refreshUrls(); return `${v} ms`; }, (v) => `${v} ms`],
    [els.sensRange, els.sensOut, (v) => { state.sens = v; refreshUrls(); return `${v}`; }, (v) => `${v}`],
    [els.deadRange, els.deadOut, (v) => { state.deadzone = v; refreshUrls(); return `${v}`; }, (v) => `${v}`],
    [els.decayRange, els.decayOut, (v) => { state.decay = v; refreshUrls(); return `${v} ms`; }, (v) => `${v} ms`],
  ];
  for (const [input, out, handler, format] of bindings) {
    syncRangeProgress(input, format(Number(input.value)));
    input.addEventListener("input", () => {
      const text = handler(Number(input.value));
      out.textContent = text;
      syncRangeProgress(input, text);
      scheduleAutoSave();
    });
  }
}

// --- Simulation & Live Input ---

const SIM_FRAMES = [
  { keys: [17, 42, 44, 32, 59], mouse: [1], wheel: "up", dx: 14, dy: -10 },
  { keys: [17, 32, 33, 45, 57, 0xE048], mouse: [1, 5], wheel: null, dx: 8, dy: 6 },
  { keys: [30, 31, 46, 36, 3, 79, 80], mouse: [2], wheel: "down", dx: -15, dy: 12 },
  { keys: [18, 29, 47, 37, 0xE04B, 0xE04D], mouse: [3, 4], wheel: null, dx: -10, dy: -12 },
];

function effectivePressMotion() {
  if (reducedMotionQuery.matches) return { depth: 0, trailMs: 0 };
  return { depth: state.pressDepth, trailMs: state.trailMs };
}

function stopSimulation() {
  state.simulating = false;
  els.simBtn.setAttribute("aria-pressed", "false");
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
  inputState.keys.clear();
  inputState.mouse.clear();
  inputState.keyTrails.clear();
  inputState.mouseTrails.clear();
  inputState.wheelDir = null;
  dirty = true;
}

function startSimulation() {
  state.simulating = true;
  els.simBtn.setAttribute("aria-pressed", "true");
  const reduced = reducedMotionQuery.matches;

  const applySimStep = () => {
    const f = SIM_FRAMES[simStep % SIM_FRAMES.length];
    simStep += 1;
    const nextKeys = new Set(f.keys);
    const nextMouse = new Set(f.mouse);
    const { trailMs } = effectivePressMotion();
    const now = performance.now();
    syncReleaseTrails(inputState.keys, nextKeys, inputState.keyTrails, now, trailMs);
    syncReleaseTrails(inputState.mouse, nextMouse, inputState.mouseTrails, now, trailMs);
    inputState.keys = nextKeys;
    inputState.mouse = nextMouse;
    inputState.wheelDir = f.wheel;
    inputState.wheelTime = now;
    inputState.pendingDx += f.dx;
    inputState.pendingDy += f.dy;
    dirty = true;
  };

  applySimStep();
  if (!reduced) {
    simTimer = setInterval(applySimStep, 650);
  }
  announce("Input simulation active.");
}

function isInteractiveTarget(target) {
  return Boolean(
    target &&
    target instanceof Element &&
    target.closest("input, textarea, select, button, a, summary, [role='tab']")
  );
}

function attachBrowserDemoListeners() {
  window.addEventListener("keydown", (e) => {
    if (isInteractiveTarget(e.target) || e.code === "Tab") return;
    if (state.simulating) stopSimulation();
    const code = DOM_CODE_TO_SCANCODE[e.code];
    if (!code) return;
    if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
    inputState.keyTrails.delete(code);
    if (!inputState.keys.has(code)) {
      inputState.keys.add(code);
      dirty = true;
    }
  });

  window.addEventListener("keyup", (e) => {
    const code = DOM_CODE_TO_SCANCODE[e.code];
    if (code && inputState.keys.delete(code)) {
      const { trailMs } = effectivePressMotion();
      if (trailMs > 0) inputState.keyTrails.set(code, performance.now());
      dirty = true;
    }
  });

  els.stageBox.addEventListener("mousedown", (e) => {
    if (state.customizeMode && e.target === els.stageCanvas) return;
    if (state.simulating) stopSimulation();
    const map = { 0: 1, 1: 3, 2: 2, 3: 4, 4: 5 };
    const btn = map[e.button];
    if (btn) {
      inputState.mouseTrails.delete(btn);
      if (!inputState.mouse.has(btn)) {
        inputState.mouse.add(btn);
        dirty = true;
      }
    }
  });

  window.addEventListener("mouseup", (e) => {
    const map = { 0: 1, 1: 3, 2: 2, 3: 4, 4: 5 };
    const btn = map[e.button];
    if (btn && inputState.mouse.delete(btn)) {
      const { trailMs } = effectivePressMotion();
      if (trailMs > 0) inputState.mouseTrails.set(btn, performance.now());
      dirty = true;
    }
  });

  els.stageBox.addEventListener("contextmenu", (e) => e.preventDefault());

  els.stageBox.addEventListener("wheel", (e) => {
    if (e.deltaY === 0) return;
    e.preventDefault();
    inputState.wheelDir = e.deltaY < 0 ? "up" : "down";
    inputState.wheelTime = performance.now();
    dirty = true;
  }, { passive: false });

  els.stageBox.addEventListener("mousemove", (e) => {
    let dx = e.movementX || 0;
    let dy = e.movementY || 0;
    if (dx === 0 && dy === 0 && lastPtr) {
      dx = e.clientX - lastPtr.x;
      dy = e.clientY - lastPtr.y;
    }
    lastPtr = { x: e.clientX, y: e.clientY };
    inputState.pendingDx += dx;
    inputState.pendingDy += dy;
    dirty = true;
  }, { passive: true });

  window.addEventListener("blur", () => {
    inputState.keys.clear();
    inputState.mouse.clear();
    inputState.keyTrails.clear();
    inputState.mouseTrails.clear();
    dirty = true;
  });
}

async function detectBridgeOrDemo() {
  const isLocalHost = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";
  try {
    if (!isLocalHost) throw new Error("Static remote host");
    const resp = await fetch("/api/info", { cache: "no-store" });
    if (!resp.ok) throw new Error("Bridge unavailable");
    const info = await resp.json();
    if (info.capture_mode !== "windows_raw_input_readonly") throw new Error("Invalid bridge");

    state.bridgeMode = "bridge";
    state.isAdmin = Boolean(info.is_admin);
    state.bridgePort = Number(info.port || 16899);

    els.modeBadge.dataset.mode = "bridge";
    els.modeLabel.textContent = "Local Bridge · Raw Input";
    els.privChip.textContent = state.isAdmin ? "Administrator" : "Standard User";
    els.bridgeNote.textContent = state.isAdmin
      ? "Running elevated. Global input capture is active across standard and elevated games."
      : "Running as Standard User. Run start-dawnstreamkit.bat as Administrator if capturing elevated games (Genshin, HSR, ZZZ).";

    const es = new EventSource("/events");
    es.onmessage = (ev) => {
      if (state.simulating) return;
      try {
        const data = JSON.parse(ev.data);
        const nextKeys = new Set(Array.isArray(data.keys) ? data.keys : []);
        const nextMouse = new Set(Array.isArray(data.mouse) ? data.mouse : []);
        const { trailMs } = effectivePressMotion();
        const now = performance.now();
        syncReleaseTrails(inputState.keys, nextKeys, inputState.keyTrails, now, trailMs);
        syncReleaseTrails(inputState.mouse, nextMouse, inputState.mouseTrails, now, trailMs);
        inputState.keys = nextKeys;
        inputState.mouse = nextMouse;
        if (typeof data.wheel_seq === "number" && data.wheel_seq !== inputState.wheelSeq) {
          inputState.wheelSeq = data.wheel_seq;
          inputState.wheelDir = data.wheel || null;
          inputState.wheelTime = now;
        }
        if (typeof data.dx === "number") inputState.pendingDx += data.dx;
        if (typeof data.dy === "number") inputState.pendingDy += data.dy;
        dirty = true;
      } catch {
        // ignore malformed packet
      }
    };
  } catch {
    state.bridgeMode = "demo";
    els.modeBadge.dataset.mode = "demo";
    els.modeLabel.textContent = "Web Demo · Browser Input";
    els.privChip.textContent = "Browser Sandbox";
    attachBrowserDemoListeners();
  }
  refreshUrls();
}

// --- Exports ---

function canvasToPngBytes(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error("PNG export failed"));
        return;
      }
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, "image/png");
  });
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function handleDownloadZip() {
  const packed = packPresetFamily(state.preset, customOptions(), currentThemeConfig());
  const pngBytes = await canvasToPngBytes(packed.atlasCanvas);
  const guide = [
    "DAWNSTREAMKIT OBS Input Overlay Pack",
    "======================================",
    "1. Install the univrsal/input-overlay plugin (v5.0.6+) in OBS Studio.",
    "2. Extract this ZIP into a folder.",
    "3. In OBS Studio: Add Source -> Input Overlay.",
    "4. Set Overlay image file to: dawnstreamkit-overlay.png",
    "5. Set Layout config file to dawnstreamkit-custom.json (or any included preset).",
    `6. Recommended mouse settings: Sensitivity ${state.sens}, Deadzone ${state.deadzone}.`,
    "",
  ].join("\n");

  const entries = [
    { name: "dawnstreamkit-overlay.png", data: pngBytes },
    ...packed.files.map((f) => ({
      name: f.filename,
      data: JSON.stringify(f.config, null, 2) + "\n",
    })),
    { name: "HOW-TO-USE.txt", data: guide },
  ];

  const zipBlob = buildZip(entries);
  const outName = `dawnstreamkit-obs-pack-${state.themeId}.zip`;
  triggerDownload(zipBlob, outName);
  announce(`Downloaded ${outName} with PNG texture and ${packed.files.length} layout configs.`);
}

async function handleDownloadPng() {
  const pngBytes = await canvasToPngBytes(atlasBuffer);
  const outName = `dawnstreamkit-overlay-${state.themeId}.png`;
  triggerDownload(new Blob([pngBytes], { type: "image/png" }), outName);
  announce(`Downloaded ${outName}.`);
}

function handleDownloadJson() {
  const clean = cleanObsConfig(builtLayout.config);
  const content = JSON.stringify(clean, null, 2) + "\n";
  triggerDownload(new Blob([content], { type: "application/json" }), state.preset.filename);
  announce(`Downloaded ${state.preset.filename}.`);
}

// --- Render Loop ---

function tick(now) {
  const dt = Math.min(100, Math.max(1, now - lastTs));
  lastTs = now;

  if (atlasBuffer && builtLayout) {
    let fdx = inputState.pendingDx;
    let fdy = inputState.pendingDy;
    inputState.pendingDx = 0;
    inputState.pendingDy = 0;

    if (Math.abs(fdx) < state.deadzone) fdx = 0;
    if (Math.abs(fdy) < state.deadzone) fdy = 0;

    if (fdx !== 0 || fdy !== 0) {
      const tx = clamp(fdx / state.sens, -1, 1);
      const ty = clamp(fdy / state.sens, -1, 1);
      inputState.dotX += (tx - inputState.dotX) * 0.72;
      inputState.dotY += (ty - inputState.dotY) * 0.72;
      dirty = true;
    } else if (inputState.dotX !== 0 || inputState.dotY !== 0) {
      const factor = Math.exp(-dt / state.decay);
      inputState.dotX *= factor;
      inputState.dotY *= factor;
      if (Math.abs(inputState.dotX) < 0.005) inputState.dotX = 0;
      if (Math.abs(inputState.dotY) < 0.005) inputState.dotY = 0;
      dirty = true;
    }

    inputState.wheelActive = Boolean(inputState.wheelDir && (now - inputState.wheelTime < WHEEL_HOLD_MS));
    if (inputState.wheelDir && !inputState.wheelActive) {
      inputState.wheelDir = null;
      dirty = true;
    }

    if (dirty && state.view === "overlay") {
      const { depth, trailMs } = effectivePressMotion();
      const hasTrails = composeFrame(stageCtx, atlasBuffer, builtLayout.config, inputState, {
        scale: 1,
        now,
        trailMs,
        pressDepth: depth,
      });
      drawCustomizeOverlay();
      dirty = hasTrails || inputState.wheelActive || inputState.dotX !== 0 || inputState.dotY !== 0;
    }
  }

  requestAnimationFrame(tick);
}

// --- Boot ---

function initWorkbenchTabs() {
  const tabs = Array.from(document.querySelectorAll('.tab-btn[role="tab"]'));
  if (tabs.length === 0) return () => {};

  function activateTab(nextTab, moveFocus = false) {
    for (const tab of tabs) {
      const active = tab === nextTab;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) panel.hidden = !active;
    }
    if (moveFocus) nextTab.focus();
  }

  for (let i = 0; i < tabs.length; i += 1) {
    const tab = tabs[i];
    tab.addEventListener("click", () => activateTab(tab, false));
    tab.addEventListener("keydown", (e) => {
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIdx = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        activateTab(tabs[nextIdx], true);
      }
    });
  }

  return (tabId) => {
    const target = tabs.find((t) => t.id === tabId);
    if (target) activateTab(target, false);
  };
}

function initProfileEvents() {
  els.quickProfileSelect.addEventListener("change", () => {
    const targetId = els.quickProfileSelect.value;
    if (targetId === state.activeProfileId) return;
    flushAutoSave();
    disarmDeleteConfirm();
    const target = profileStore.profiles.find((p) => p.id === targetId);
    if (target) {
      applyProfileToState(target);
      saveProfileStore(profileStore);
      announce(`Switched to profile "${target.name}".`);
    }
  });

  els.renameProfileBtn.addEventListener("click", () => {
    const active = getActiveProfile();
    if (!active) return;
    const nextName = els.profileNameInput.value.trim().slice(0, 32);
    if (!nextName) {
      announce("Enter a profile name before renaming.");
      return;
    }
    active.name = nextName;
    flushAutoSave();
    announce(`Renamed profile to "${nextName}".`);
  });

  els.newProfileBtn.addEventListener("click", () => {
    flushAutoSave();
    disarmDeleteConfirm();
    const typed = els.profileNameInput.value.trim().slice(0, 32);
    const active = getActiveProfile();
    const fallbackName = `Profile ${profileStore.profiles.length + 1}`;
    const nextName = typed && (!active || typed !== active.name) ? typed : fallbackName;
    const fresh = sanitizeProfileData(
      { id: createProfileId(), name: nextName, ...STARTER_TEMPLATES[0].data },
      nextName
    );
    profileStore.profiles.push(fresh);
    profileStore.activeId = fresh.id;
    applyProfileToState(fresh);
    saveProfileStore(profileStore);
    announce(`Created new profile "${fresh.name}".`);
  });

  els.duplicateProfileBtn.addEventListener("click", () => {
    flushAutoSave();
    disarmDeleteConfirm();
    const current = snapshotCurrentProfile();
    const copyName = `${current.name} Copy`.slice(0, 32);
    const cloned = sanitizeProfileData(
      { ...current, id: createProfileId(), name: copyName },
      copyName
    );
    profileStore.profiles.push(cloned);
    profileStore.activeId = cloned.id;
    applyProfileToState(cloned);
    saveProfileStore(profileStore);
    announce(`Duplicated profile as "${cloned.name}".`);
  });

  els.deleteProfileBtn.addEventListener("click", () => {
    if (profileStore.profiles.length <= 1) return;
    if (!deleteArmed) {
      deleteArmed = true;
      els.deleteProfileBtn.textContent = "Confirm Delete?";
      els.deleteProfileBtn.classList.add("btn-danger-armed");
      deleteArmTimer = setTimeout(disarmDeleteConfirm, 4000);
      return;
    }
    disarmDeleteConfirm();
    const removed = getActiveProfile();
    profileStore.profiles = profileStore.profiles.filter((p) => p.id !== state.activeProfileId);
    const next = profileStore.profiles[0];
    profileStore.activeId = next.id;
    applyProfileToState(next);
    saveProfileStore(profileStore);
    announce(`Deleted profile "${removed ? removed.name : "Profile"}". Switched to "${next.name}".`);
  });

  els.deleteProfileBtn.addEventListener("blur", () => {
    if (deleteArmed) disarmDeleteConfirm();
  });

  els.exportProfileBtn.addEventListener("click", () => {
    flushAutoSave();
    const active = getActiveProfile();
    if (!active) return;
    const payload = exportProfilePayload(active);
    const filename = `dawnstreamkit-profile-${slugifyProfileName(active.name)}.json`;
    triggerDownload(new Blob([JSON.stringify(payload, null, 2) + "\n"], { type: "application/json" }), filename);
    announce(`Exported ${filename}.`);
  });

  els.importProfileBtn.addEventListener("click", () => {
    els.importProfileFile.value = "";
    els.importProfileFile.click();
  });

  els.importProfileFile.addEventListener("change", async () => {
    const file = els.importProfileFile.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedProfile(text);
      flushAutoSave();
      disarmDeleteConfirm();
      profileStore.profiles.push(imported);
      profileStore.activeId = imported.id;
      applyProfileToState(imported);
      saveProfileStore(profileStore);
      announce(`Imported profile "${imported.name}".`);
    } catch (err) {
      announce(`Import failed: ${err.message}`);
    }
  });
}

function boot() {
  try {
    initColorScheme();
    const activateWorkbenchTab = initWorkbenchTabs();
    renderPresetCards();
    renderThemeButtons();
    renderKeyStyleButtons();
    renderColorPickers();
    initSliders();
    renderGamePresets();
    renderStarterTemplates();
    initProfileEvents();

    if (els.browseGamePresetsBtn) {
      els.browseGamePresetsBtn.addEventListener("click", () => {
        activateWorkbenchTab("tab-profiles");
        if (els.gamePresetsSection) {
          els.gamePresetsSection.scrollIntoView({
            behavior: reducedMotionQuery.matches ? "auto" : "smooth",
            block: "nearest",
          });
        }
      });
    }

    profileStore = loadProfileStore();
    const initialProfile =
      profileStore.profiles.find((p) => p.id === profileStore.activeId) ||
      profileStore.profiles[0];
    applyProfileToState(initialProfile);
    saveProfileStore(profileStore);

    updateViewMode();
    updateBackdrop("dark");

    els.stageState.hidden = true;
    els.stageCanvas.hidden = false;

    for (const btn of document.querySelectorAll(".seg-btn[data-view]")) {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.view;
        updateViewMode();
      });
    }
    for (const btn of document.querySelectorAll(".seg-btn[data-backdrop]")) {
      btn.addEventListener("click", () => updateBackdrop(btn.dataset.backdrop));
    }

    for (const [el, zoneKey] of [
      [els.zoneFn, "fn"],
      [els.zoneNav, "nav"],
      [els.zoneNum, "num"],
      [els.zoneMouse, "mouse"],
    ]) {
      el.addEventListener("change", () => {
        state.zones[zoneKey] = el.checked;
        rebuildLayoutAndAtlas();
        scheduleAutoSave();
      });
    }

    els.customizeBtn.addEventListener("click", () => {
      state.customizeMode = !state.customizeMode;
      if (!state.customizeMode) {
        state.hoveredKeyId = null;
      }
      if (state.customizeMode && state.view === "atlas") {
        state.view = "overlay";
        updateViewMode();
      }
      syncSelectedKeyBar();
      dirty = true;
      announce(state.customizeMode ? "Customize Keys mode enabled. Click any key on the preview." : "Customize Keys mode closed.");
    });

    els.stageCanvas.addEventListener("click", handleStageCanvasClick);
    els.stageCanvas.addEventListener("pointermove", handleStageCanvasMove);
    els.stageCanvas.addEventListener("pointerleave", handleStageCanvasLeave);

    els.keyLabelInput.addEventListener("input", () => {
      if (!state.selectedKeyId) return;
      const cleaned = els.keyLabelInput.value.replace(/[,:]/g, "");
      if (cleaned !== els.keyLabelInput.value) els.keyLabelInput.value = cleaned;
      if (cleaned.trim()) {
        state.customLabels[state.selectedKeyId] = cleaned.trim();
      } else {
        delete state.customLabels[state.selectedKeyId];
      }
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
    });

    els.keyColorPicker.addEventListener("input", () => {
      if (!state.selectedKeyId) return;
      const hex = els.keyColorPicker.value.toUpperCase();
      state.customColors[state.selectedKeyId] = hex;
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
    });

    els.clearKeyColorBtn.addEventListener("click", () => {
      if (!state.selectedKeyId) return;
      delete state.customColors[state.selectedKeyId];
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
      announce(`Cleared custom color for ${state.selectedKeyId.toUpperCase()}.`);
    });

    els.toggleHideKeyBtn.addEventListener("click", () => {
      if (!state.selectedKeyId) return;
      if (state.hiddenKeys.has(state.selectedKeyId)) {
        state.hiddenKeys.delete(state.selectedKeyId);
      } else {
        state.hiddenKeys.add(state.selectedKeyId);
      }
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
    });

    els.resetCustomKeysBtn.addEventListener("click", () => {
      state.hiddenKeys.clear();
      state.customLabels = {};
      state.customColors = {};
      state.selectedKeyId = null;
      rebuildLayoutAndAtlas();
      scheduleAutoSave();
      announce("All custom key labels, colors, and visibility restored.");
    });

    els.simBtn.addEventListener("click", () => {
      if (state.simulating) {
        stopSimulation();
        announce("Input simulation stopped.");
      } else {
        startSimulation();
      }
    });

    els.resetThemeBtn.addEventListener("click", () => {
      state.keyStyle = "sculpted";
      for (const b of els.keyStyleGrid.querySelectorAll(".style-btn")) {
        b.setAttribute("aria-pressed", String(b.dataset.style === "sculpted"));
      }
      state.radius = 10;
      state.opacity = 100;
      els.radiusRange.value = "10";
      els.opacityRange.value = "100";
      els.radiusOut.textContent = "10 px";
      els.opacityOut.textContent = "100%";
      syncRangeProgress(els.radiusRange, "10 px");
      syncRangeProgress(els.opacityRange, "100%");
      selectTheme(state.themeId);
      announce("Theme colors, keycap style, and geometry reset.");
    });

    els.copyUrlBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(els.browserUrl.value);
      } catch {
        els.browserUrl.select();
        document.execCommand("copy");
      }
      announce("Browser Source URL copied to clipboard.");
    });

    els.downloadZipBtn.addEventListener("click", () => {
      handleDownloadZip().catch((err) => announce(`ZIP export failed: ${err.message}`));
    });
    els.downloadPngBtn.addEventListener("click", () => {
      handleDownloadPng().catch((err) => announce(`PNG export failed: ${err.message}`));
    });
    els.downloadJsonBtn.addEventListener("click", handleDownloadJson);

    detectBridgeOrDemo();
    requestAnimationFrame(tick);
  } catch (err) {
    els.stageState.hidden = false;
    els.stageState.classList.add("is-error");
    els.stageState.textContent = `Initialization error: ${err.message}`;
  }
}

boot();
