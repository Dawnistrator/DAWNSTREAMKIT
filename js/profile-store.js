// DAWNSTREAMKIT localStorage profile persistence, starter templates, and JSON import/export.

import {
  PRESETS,
  THEMES,
  normalizeHex,
  resolveKeyStyle,
  resolvePreset,
} from "./dawnstreamkit-engine.js";

export const STORAGE_PROFILES_KEY = "dawnstreamkit-profiles-v1";
export const PROFILE_SCHEMA = "dawnstreamkit-profile-v1";

export const STARTER_TEMPLATES = [
  {
    id: "tpl-full-studio",
    name: "Full-Size Studio",
    summary: "104-Key · Obsidian · Sculpted",
    data: {
      preset: "dawnstreamkit-full100.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: {},
      customColors: {},
      themeId: "obsidian",
      keyStyle: "sculpted",
      radius: 10,
      opacity: 100,
      pressDepth: 1,
      trailMs: 90,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "tpl-fps-tactical",
    name: "FPS Tactical",
    summary: "WASD + Mouse · Warm Sand · Color-Coded",
    data: {
      preset: "dawnstreamkit-wasd-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { space: "JUMP" },
      customColors: {
        w: "#F59E0B",
        a: "#F59E0B",
        s: "#F59E0B",
        d: "#F59E0B",
        r: "#EF4444",
        f: "#38BDF8",
      },
      themeId: "warm-sand",
      keyStyle: "sculpted",
      radius: 10,
      opacity: 100,
      pressDepth: 2,
      trailMs: 110,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "tpl-tkl-outline",
    name: "Minimalist TKL Outline",
    summary: "TKL + Mouse · Outline · Smooth Trail",
    data: {
      preset: "dawnstreamkit-tkl-mouse.json",
      zones: { fn: true, nav: true, num: false, mouse: true },
      hiddenKeys: [],
      customLabels: {},
      customColors: {
        w: "#F59E0B",
        a: "#F59E0B",
        s: "#F59E0B",
        d: "#F59E0B",
      },
      themeId: "obsidian",
      keyStyle: "outline",
      radius: 8,
      opacity: 100,
      pressDepth: 1,
      trailMs: 120,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
];

function clampNum(value, fallback, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function createProfileId() {
  const rand = Math.random().toString(36).slice(2, 7);
  return `p_${Date.now().toString(36)}_${rand}`;
}

export function slugifyProfileName(name) {
  const slug = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "studio";
}

export function sanitizeProfileData(raw, fallbackName = "Default Studio") {
  const src = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const preset = resolvePreset(src.preset);
  const baseDef = preset.defaultZones || PRESETS[0].defaultZones;
  const rawZones = src.zones && typeof src.zones === "object" ? src.zones : {};

  const theme = THEMES[src.themeId] || THEMES.obsidian;
  const rawColors = src.colors && typeof src.colors === "object" ? src.colors : {};

  const cleanHidden = [];
  if (Array.isArray(src.hiddenKeys)) {
    const seen = new Set();
    for (const item of src.hiddenKeys) {
      const id = String(item || "").trim().toLowerCase();
      if (id && !seen.has(id)) {
        seen.add(id);
        cleanHidden.push(id);
      }
    }
  }

  const cleanLabels = {};
  if (src.customLabels && typeof src.customLabels === "object" && !Array.isArray(src.customLabels)) {
    for (const [k, v] of Object.entries(src.customLabels)) {
      const key = String(k || "").trim().toLowerCase();
      const val = String(v || "").replace(/[,:]/g, "").trim().slice(0, 12);
      if (key && val) cleanLabels[key] = val;
    }
  }

  const cleanKeyColors = {};
  if (src.customColors && typeof src.customColors === "object" && !Array.isArray(src.customColors)) {
    for (const [k, v] of Object.entries(src.customColors)) {
      const key = String(k || "").trim().toLowerCase();
      const hex = normalizeHex(String(v || ""), "");
      if (key && hex) cleanKeyColors[key] = hex;
    }
  }

  const rawName = String(src.name || "").trim().slice(0, 32);

  return {
    id: typeof src.id === "string" && src.id.trim() ? src.id.trim().slice(0, 48) : createProfileId(),
    name: rawName || fallbackName,
    preset: preset.filename,
    zones: {
      fn: typeof rawZones.fn === "boolean" ? rawZones.fn : Boolean(baseDef.fn),
      nav: typeof rawZones.nav === "boolean" ? rawZones.nav : Boolean(baseDef.nav),
      num: typeof rawZones.num === "boolean" ? rawZones.num : Boolean(baseDef.num),
      mouse: typeof rawZones.mouse === "boolean" ? rawZones.mouse : Boolean(baseDef.mouse),
    },
    hiddenKeys: cleanHidden,
    customLabels: cleanLabels,
    customColors: cleanKeyColors,
    themeId: theme.id,
    colors: {
      keySurface: normalizeHex(rawColors.keySurface, theme.keySurface),
      keyText: normalizeHex(rawColors.keyText, theme.keyText),
      accent: normalizeHex(rawColors.accent, theme.accent),
      pressedText: normalizeHex(rawColors.pressedText, theme.pressedText),
      border: normalizeHex(rawColors.border, theme.border),
    },
    keyStyle: resolveKeyStyle(src.keyStyle),
    radius: clampNum(src.radius, 10, 4, 14),
    opacity: clampNum(src.opacity, 100, 50, 100),
    pressDepth: clampNum(src.pressDepth, 1, 0, 3),
    trailMs: clampNum(src.trailMs, 90, 0, 240),
    sens: clampNum(src.sens, 20, 5, 80),
    deadzone: clampNum(src.deadzone, 1, 0, 15),
    decay: clampNum(src.decay, 110, 40, 300),
    updatedAt: typeof src.updatedAt === "string" ? src.updatedAt : new Date().toISOString(),
  };
}

export function loadProfileStore() {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const profiles = parsed.profiles.map((p, idx) =>
          sanitizeProfileData(p, `Profile ${idx + 1}`)
        );
        const activeId = profiles.some((p) => p.id === parsed.activeId)
          ? parsed.activeId
          : profiles[0].id;
        return { activeId, profiles };
      }
    }
  } catch {
    // fall through to clean default store
  }

  const def = sanitizeProfileData({ name: "Default Studio", ...STARTER_TEMPLATES[0].data }, "Default Studio");
  return { activeId: def.id, profiles: [def] };
}

export function saveProfileStore(store) {
  try {
    localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function exportProfilePayload(profile) {
  const clean = sanitizeProfileData(profile, "Exported Profile");
  return {
    schema: PROFILE_SCHEMA,
    exportedAt: new Date().toISOString(),
    ...clean,
  };
}

export function parseImportedProfile(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(String(jsonText || ""));
  } catch {
    throw new Error("Invalid JSON file.");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Profile JSON must be an object.");
  }

  const hasRecognizedField =
    parsed.schema === PROFILE_SCHEMA ||
    typeof parsed.preset === "string" ||
    typeof parsed.themeId === "string" ||
    typeof parsed.keyStyle === "string" ||
    (parsed.customLabels && typeof parsed.customLabels === "object") ||
    (parsed.customColors && typeof parsed.customColors === "object");

  if (!hasRecognizedField) {
    throw new Error("File is not a valid DAWNSTREAMKIT profile.");
  }

  const clean = sanitizeProfileData(parsed, "Imported Profile");
  clean.id = createProfileId();
  return clean;
}
