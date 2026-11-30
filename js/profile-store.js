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

export const GAME_PRESETS = [
  {
    id: "game-genshin",
    name: "Genshin Impact",
    category: "Action RPG",
    summary: "WASD + ZXCV + Mouse · Skill E, Burst Q, Gadget Z",
    swatches: ["#F59E0B", "#38BDF8", "#A855F7"],
    data: {
      preset: "dawnstreamkit-wasd-zxcv-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { shift: "DASH", space: "JUMP" },
      customColors: {
        w: "#F59E0B",
        a: "#F59E0B",
        s: "#F59E0B",
        d: "#F59E0B",
        e: "#38BDF8",
        q: "#A855F7",
        "1": "#E6BE97",
        "2": "#E6BE97",
        "3": "#E6BE97",
        "4": "#E6BE97",
        z: "#34D399",
      },
      themeId: "warm-sand",
      keyStyle: "sculpted",
      radius: 10,
      opacity: 100,
      pressDepth: 1,
      trailMs: 110,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "game-zzz",
    name: "Zenless Zone Zero",
    category: "Action RPG",
    summary: "WASD + ZXCV + Mouse · EX E, Ult Q, Assist C/Space",
    swatches: ["#D9F99D", "#F97316", "#EC4899"],
    data: {
      preset: "dawnstreamkit-wasd-zxcv-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { shift: "DODGE", space: "SWAP" },
      customColors: {
        e: "#F97316",
        q: "#EC4899",
        shift: "#38BDF8",
        space: "#D9F99D",
        c: "#A3E635",
      },
      themeId: "obsidian",
      colors: {
        keySurface: "#1B1D22",
        keyText: "#F4F4F5",
        accent: "#D9F99D",
        pressedText: "#111214",
        border: "#3B404C",
      },
      keyStyle: "flat",
      radius: 8,
      opacity: 100,
      pressDepth: 2,
      trailMs: 100,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "game-hsr",
    name: "Honkai: Star Rail",
    category: "Turn-Based RPG",
    summary: "WASD + ZXCV + Mouse · Skill E, Ults 1-4, Auto V",
    swatches: ["#60A5FA", "#F59E0B", "#C084FC"],
    data: {
      preset: "dawnstreamkit-wasd-zxcv-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { shift: "RUN", space: "ULT" },
      customColors: {
        q: "#38BDF8",
        e: "#F59E0B",
        "1": "#C084FC",
        "2": "#C084FC",
        "3": "#C084FC",
        "4": "#C084FC",
        v: "#34D399",
      },
      themeId: "cyber-cyan",
      colors: {
        keySurface: "#131D27",
        keyText: "#E2F1FF",
        accent: "#60A5FA",
        pressedText: "#082032",
        border: "#2B4A66",
      },
      keyStyle: "sculpted",
      radius: 10,
      opacity: 100,
      pressDepth: 1,
      trailMs: 120,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "game-wuwa",
    name: "Wuthering Waves",
    category: "Action RPG",
    summary: "WASD + ZXCV + Mouse · Echo Q, Skill E, Ult R",
    swatches: ["#E2E8F0", "#38BDF8", "#F43F5E"],
    data: {
      preset: "dawnstreamkit-wasd-zxcv-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { shift: "DODGE", space: "JUMP" },
      customColors: {
        q: "#38BDF8",
        e: "#F59E0B",
        r: "#F43F5E",
        "1": "#CBD5E1",
        "2": "#CBD5E1",
        "3": "#CBD5E1",
        shift: "#2DD4BF",
      },
      themeId: "obsidian",
      keyStyle: "outline",
      radius: 8,
      opacity: 100,
      pressDepth: 1,
      trailMs: 130,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "game-valorant",
    name: "Valorant",
    category: "Tactical FPS",
    summary: "WASD + ZXCV + Mouse · Abilities Q E C, Ult X",
    swatches: ["#DC2638", "#38BDF8", "#F59E0B"],
    data: {
      preset: "dawnstreamkit-wasd-zxcv-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { shift: "WALK", ctrl: "CROUCH" },
      customColors: {
        q: "#38BDF8",
        c: "#38BDF8",
        e: "#F59E0B",
        x: "#DC2638",
        "4": "#FBBF24",
      },
      themeId: "esports-crimson",
      colors: {
        keySurface: "#1B1B1F",
        keyText: "#F4F4F5",
        accent: "#DC2638",
        pressedText: "#FFFFFF",
        border: "#3F3F46",
      },
      keyStyle: "flat",
      radius: 6,
      opacity: 100,
      pressDepth: 1,
      trailMs: 80,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "game-cs2",
    name: "Counter-Strike 2",
    category: "Tactical FPS",
    summary: "WASD + ZXCV + Mouse · Use E, Reload R, Nades 4",
    swatches: ["#F59E0B", "#22C55E", "#EF4444"],
    data: {
      preset: "dawnstreamkit-wasd-zxcv-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { shift: "WALK", ctrl: "CROUCH", space: "JUMP" },
      customColors: {
        w: "#F59E0B",
        a: "#F59E0B",
        s: "#F59E0B",
        d: "#F59E0B",
        e: "#22C55E",
        r: "#EF4444",
        "4": "#38BDF8",
      },
      themeId: "warm-sand",
      colors: {
        keySurface: "#1C1F26",
        keyText: "#F1F5F9",
        accent: "#F59E0B",
        pressedText: "#111214",
        border: "#3B4252",
      },
      keyStyle: "sculpted",
      radius: 8,
      opacity: 100,
      pressDepth: 1,
      trailMs: 70,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "game-apex",
    name: "Apex Legends",
    category: "Battle Royale",
    summary: "WASD + ZXCV + Mouse · Tac Q, Ult Z, Heal 4, Slide C",
    swatches: ["#C81E3A", "#38BDF8", "#22C55E"],
    data: {
      preset: "dawnstreamkit-wasd-zxcv-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { shift: "SPRINT", ctrl: "SLIDE", space: "JUMP" },
      customColors: {
        q: "#38BDF8",
        z: "#F59E0B",
        "4": "#22C55E",
        c: "#A855F7",
        v: "#EF4444",
      },
      themeId: "esports-crimson",
      keyStyle: "sculpted",
      radius: 8,
      opacity: 100,
      pressDepth: 2,
      trailMs: 90,
      sens: 20,
      deadzone: 1,
      decay: 110,
    },
  },
  {
    id: "game-fortnite",
    name: "Fortnite",
    category: "Battle Royale",
    summary: "WASD + ZXCV + Mouse · Edit F, Builds Z X C V",
    swatches: ["#38BDF8", "#F59E0B", "#A855F7"],
    data: {
      preset: "dawnstreamkit-wasd-zxcv-mouse.json",
      zones: { fn: true, nav: true, num: true, mouse: false },
      hiddenKeys: [],
      customLabels: { shift: "SPRINT", space: "JUMP" },
      customColors: {
        q: "#A855F7",
        f: "#F59E0B",
        z: "#38BDF8",
        x: "#38BDF8",
        c: "#38BDF8",
        v: "#38BDF8",
      },
      themeId: "cyber-cyan",
      keyStyle: "flat",
      radius: 10,
      opacity: 100,
      pressDepth: 2,
      trailMs: 90,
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
