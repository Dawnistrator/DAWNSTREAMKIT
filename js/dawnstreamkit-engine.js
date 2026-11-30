// DAWNSTREAMKIT Overlay Engine: 104-key ANSI + gaming WASD presets, dynamic 3px-gutter
// shelf atlas packer, 6 WCAG AA themes, keycap style presets, and Canvas 2D compositor.

export const INNER_BORDER = 3;

export const KEYCAP_STYLES = [
  { id: "sculpted", label: "Sculpted 3D", desc: "Beveled mechanical keycap" },
  { id: "flat",     label: "Flat Matte",  desc: "Solid minimal keycap" },
  { id: "outline",  label: "Outline",     desc: "Wireframe idle, solid press" },
];

export function resolveKeyStyle(styleId) {
  const raw = String(styleId || "").trim().toLowerCase();
  return KEYCAP_STYLES.some((s) => s.id === raw) ? raw : "sculpted";
}

// --- 64px Gaming WASD Sprites (for compact gaming presets) ---
export const WASD_KEYS = {
  esc:   { label: "ESC",   kind: "mod",  code: 1,  w: 50,  h: 46 },
  tilde: { label: "~",     kind: "sec",  code: 41, w: 46,  h: 46 },
  "1":   { label: "1",     kind: "sec",  code: 2,  w: 64,  h: 46 },
  "2":   { label: "2",     kind: "sec",  code: 3,  w: 64,  h: 46 },
  "3":   { label: "3",     kind: "sec",  code: 4,  w: 64,  h: 46 },
  "4":   { label: "4",     kind: "sec",  code: 5,  w: 64,  h: 46 },
  tab:   { label: "TAB",   kind: "mod",  code: 15, w: 104, h: 64 },
  q:     { label: "Q",     kind: "sec",  code: 16, w: 64,  h: 64 },
  w:     { label: "W",     kind: "hero", code: 17, w: 64,  h: 64 },
  e:     { label: "E",     kind: "sec",  code: 18, w: 64,  h: 64 },
  r:     { label: "R",     kind: "sec",  code: 19, w: 64,  h: 64 },
  alt:   { label: "ALT",   kind: "mod",  code: 56, w: 64,  h: 64 },
  shift: { label: "SHIFT", kind: "mod",  code: 42, w: 104, h: 64 },
  caps:  { label: "CAPS",  kind: "mod",  code: 58, w: 104, h: 64 },
  a:     { label: "A",     kind: "hero", code: 30, w: 64,  h: 64 },
  s:     { label: "S",     kind: "hero", code: 31, w: 64,  h: 64 },
  d:     { label: "D",     kind: "hero", code: 32, w: 64,  h: 64 },
  f:     { label: "F",     kind: "sec",  code: 33, w: 64,  h: 64 },
  z:     { label: "Z",     kind: "sec",  code: 44, w: 64,  h: 64 },
  x:     { label: "X",     kind: "sec",  code: 45, w: 64,  h: 64 },
  c:     { label: "C",     kind: "sec",  code: 46, w: 64,  h: 64 },
  v:     { label: "V",     kind: "sec",  code: 47, w: 64,  h: 64 },
  ctrl:  { label: "CTRL",  kind: "mod",  code: 29, w: 104, h: 64 },
  space: { label: "SPACE", kind: "mod",  code: 57, w: 208, h: 64 },
};

// --- Full-Size 100% ANSI 104-Key Grid (1u = 44px, gap = 6px, pitch = 50px) ---
function k104(id, zone, inFnRow, code, x, y, w, h, label, kind) {
  return { id, zone, inFnRow, code, x, y, w, h, label, kind };
}

export const FULL104_KEYS = [
  // Row 0: Function Row (y=16, h=40) - 16 keys
  k104("esc", "main", true, 1, 16, 16, 44, 40, "ESC", "mod"),
  k104("f1",  "main", true, 59, 116, 16, 44, 40, "F1", "mod"),
  k104("f2",  "main", true, 60, 166, 16, 44, 40, "F2", "mod"),
  k104("f3",  "main", true, 61, 216, 16, 44, 40, "F3", "mod"),
  k104("f4",  "main", true, 62, 266, 16, 44, 40, "F4", "mod"),
  k104("f5",  "main", true, 63, 341, 16, 44, 40, "F5", "mod"),
  k104("f6",  "main", true, 64, 391, 16, 44, 40, "F6", "mod"),
  k104("f7",  "main", true, 65, 441, 16, 44, 40, "F7", "mod"),
  k104("f8",  "main", true, 66, 491, 16, 44, 40, "F8", "mod"),
  k104("f9",  "main", true, 67, 566, 16, 44, 40, "F9", "mod"),
  k104("f10", "main", true, 68, 616, 16, 44, 40, "F10", "mod"),
  k104("f11", "main", true, 87, 666, 16, 44, 40, "F11", "mod"),
  k104("f12", "main", true, 88, 716, 16, 44, 40, "F12", "mod"),
  k104("prtsc", "nav", true, 0x0E37, 778, 16, 44, 40, "PRT", "mod"),
  k104("scrlk", "nav", true, 0x0046, 828, 16, 44, 40, "SCR", "mod"),
  k104("pause", "nav", true, 0x0E45, 878, 16, 44, 40, "PAU", "mod"),

  // Row 1: Number Row (y=68, h=44) - 21 keys
  k104("tilde",     "main", false, 41, 16,  68, 44, 44, "~", "sec"),
  k104("1",         "main", false, 2,  66,  68, 44, 44, "1", "sec"),
  k104("2",         "main", false, 3,  116, 68, 44, 44, "2", "sec"),
  k104("3",         "main", false, 4,  166, 68, 44, 44, "3", "sec"),
  k104("4",         "main", false, 5,  216, 68, 44, 44, "4", "sec"),
  k104("5",         "main", false, 6,  266, 68, 44, 44, "5", "sec"),
  k104("6",         "main", false, 7,  316, 68, 44, 44, "6", "sec"),
  k104("7",         "main", false, 8,  366, 68, 44, 44, "7", "sec"),
  k104("8",         "main", false, 9,  416, 68, 44, 44, "8", "sec"),
  k104("9",         "main", false, 10, 466, 68, 44, 44, "9", "sec"),
  k104("0",         "main", false, 11, 516, 68, 44, 44, "0", "sec"),
  k104("minus",     "main", false, 12, 566, 68, 44, 44, "-", "sec"),
  k104("equal",     "main", false, 13, 616, 68, 44, 44, "=", "sec"),
  k104("backspace", "main", false, 14, 666, 68, 94, 44, "BKSP", "mod"),
  k104("ins",       "nav",  false, 0x0E52, 778, 68, 44, 44, "INS", "mod"),
  k104("home",      "nav",  false, 0x0E47, 828, 68, 44, 44, "HOME", "mod"),
  k104("pgup",      "nav",  false, 0x0E49, 878, 68, 44, 44, "PGUP", "mod"),
  k104("numlock",   "num",  false, 69,     940,  68, 44, 44, "NUM", "mod"),
  k104("num_div",   "num",  false, 0x0E35, 990,  68, 44, 44, "/", "sec"),
  k104("num_mul",   "num",  false, 55,     1040, 68, 44, 44, "*", "sec"),
  k104("num_sub",   "num",  false, 74,     1090, 68, 44, 44, "-", "sec"),

  // Row 2: QWERTY Row (y=118, h=44) - 21 keys
  k104("tab",       "main", false, 15, 16,  118, 69, 44, "TAB", "mod"),
  k104("q",         "main", false, 16, 91,  118, 44, 44, "Q", "sec"),
  k104("w",         "main", false, 17, 141, 118, 44, 44, "W", "hero"),
  k104("e",         "main", false, 18, 191, 118, 44, 44, "E", "sec"),
  k104("r",         "main", false, 19, 241, 118, 44, 44, "R", "sec"),
  k104("t",         "main", false, 20, 291, 118, 44, 44, "T", "sec"),
  k104("y",         "main", false, 21, 341, 118, 44, 44, "Y", "sec"),
  k104("u",         "main", false, 22, 391, 118, 44, 44, "U", "sec"),
  k104("i",         "main", false, 23, 441, 118, 44, 44, "I", "sec"),
  k104("o",         "main", false, 24, 491, 118, 44, 44, "O", "sec"),
  k104("p",         "main", false, 25, 541, 118, 44, 44, "P", "sec"),
  k104("lbracket",  "main", false, 26, 591, 118, 44, 44, "[", "sec"),
  k104("rbracket",  "main", false, 27, 641, 118, 44, 44, "]", "sec"),
  k104("backslash", "main", false, 43, 691, 118, 69, 44, "\\", "sec"),
  k104("del",       "nav",  false, 0x0E53, 778, 118, 44, 44, "DEL", "mod"),
  k104("end",       "nav",  false, 0x0E4F, 828, 118, 44, 44, "END", "mod"),
  k104("pgdn",      "nav",  false, 0x0E51, 878, 118, 44, 44, "PGDN", "mod"),
  k104("num_7",     "num",  false, 71, 940,  118, 44, 44, "7", "sec"),
  k104("num_8",     "num",  false, 72, 990,  118, 44, 44, "8", "sec"),
  k104("num_9",     "num",  false, 73, 1040, 118, 44, 44, "9", "sec"),
  k104("num_add",   "num",  false, 78, 1090, 118, 44, 94, "+", "sec"),

  // Row 3: Home Row (y=168, h=44) - 16 keys
  k104("caps",      "main", false, 58, 16,  168, 82,  44, "CAPS", "mod"),
  k104("a",         "main", false, 30, 104, 168, 44,  44, "A", "hero"),
  k104("s",         "main", false, 31, 154, 168, 44,  44, "S", "hero"),
  k104("d",         "main", false, 32, 204, 168, 44,  44, "D", "hero"),
  k104("f",         "main", false, 33, 254, 168, 44,  44, "F", "sec"),
  k104("g",         "main", false, 34, 304, 168, 44,  44, "G", "sec"),
  k104("h",         "main", false, 35, 354, 168, 44,  44, "H", "sec"),
  k104("j",         "main", false, 36, 404, 168, 44,  44, "J", "sec"),
  k104("k",         "main", false, 37, 454, 168, 44,  44, "K", "sec"),
  k104("l",         "main", false, 38, 504, 168, 44,  44, "L", "sec"),
  k104("semicolon", "main", false, 39, 554, 168, 44,  44, ";", "sec"),
  k104("quote",     "main", false, 40, 604, 168, 44,  44, "'", "sec"),
  k104("enter",     "main", false, 28, 654, 168, 106, 44, "ENTER", "mod"),
  k104("num_4",     "num",  false, 75, 940,  168, 44, 44, "4", "sec"),
  k104("num_5",     "num",  false, 76, 990,  168, 44, 44, "5", "sec"),
  k104("num_6",     "num",  false, 77, 1040, 168, 44, 44, "6", "sec"),

  // Row 4: Shift Row (y=218, h=44) - 17 keys
  k104("lshift",    "main", false, 42, 16,  218, 107, 44, "SHIFT", "mod"),
  k104("z",         "main", false, 44, 129, 218, 44,  44, "Z", "sec"),
  k104("x",         "main", false, 45, 179, 218, 44,  44, "X", "sec"),
  k104("c",         "main", false, 46, 229, 218, 44,  44, "C", "sec"),
  k104("v",         "main", false, 47, 279, 218, 44,  44, "V", "sec"),
  k104("b",         "main", false, 48, 329, 218, 44,  44, "B", "sec"),
  k104("n",         "main", false, 49, 379, 218, 44,  44, "N", "sec"),
  k104("m",         "main", false, 50, 429, 218, 44,  44, "M", "sec"),
  k104("comma",     "main", false, 51, 479, 218, 44,  44, ",", "sec"),
  k104("period",    "main", false, 52, 529, 218, 44,  44, ".", "sec"),
  k104("slash",     "main", false, 53, 579, 218, 44,  44, "/", "sec"),
  k104("rshift",    "main", false, 54, 629, 218, 131, 44, "SHIFT", "mod"),
  k104("up",        "nav",  false, 0xE048, 828,  218, 44, 44, "\u25B2", "mod"),
  k104("num_1",     "num",  false, 79,     940,  218, 44, 44, "1", "sec"),
  k104("num_2",     "num",  false, 80,     990,  218, 44, 44, "2", "sec"),
  k104("num_3",     "num",  false, 81,     1040, 218, 44, 44, "3", "sec"),
  k104("num_enter", "num",  false, 0x0E1C, 1090, 218, 44, 94, "ENT", "mod"),

  // Row 5: Bottom Row (y=268, h=44) - 13 keys
  k104("lctrl",  "main", false, 29,     16,  268, 57,  44, "CTRL", "mod"),
  k104("lwin",   "main", false, 0x0E5B, 79,  268, 57,  44, "WIN", "mod"),
  k104("lalt",   "main", false, 56,     142, 268, 57,  44, "ALT", "mod"),
  k104("space",  "main", false, 57,     205, 268, 303, 44, "SPACE", "mod"),
  k104("ralt",   "main", false, 0x0E38, 514, 268, 57,  44, "ALT", "mod"),
  k104("rwin",   "main", false, 0x0E5C, 577, 268, 57,  44, "WIN", "mod"),
  k104("menu",   "main", false, 0x0E5D, 640, 268, 57,  44, "MENU", "mod"),
  k104("rctrl",  "main", false, 0x0E1D, 703, 268, 57,  44, "CTRL", "mod"),
  k104("left",   "nav",  false, 0xE04B, 778, 268, 44,  44, "\u25C4", "mod"),
  k104("down",   "nav",  false, 0xE050, 828, 268, 44,  44, "\u25BC", "mod"),
  k104("right",  "nav",  false, 0xE04D, 878, 268, 44,  44, "\u25BA", "mod"),
  k104("num_0",  "num",  false, 82,     940,  268, 94, 44, "0", "sec"),
  k104("num_dot","num",  false, 83,     1040, 268, 44, 44, ".", "sec"),
];

export const MOUSE_BUTTON_DEFS = {
  lmb: { w: 76, h: 106, code: 1, label: "LMB" },
  rmb: { w: 76, h: 106, code: 2, label: "RMB" },
  mb5: { w: 14, h: 37, code: 5, label: "MB5" },
  mb4: { w: 14, h: 37, code: 4, label: "MB4" },
};

// Complete 104-key KeyboardEvent.code -> libuiohook scan code mapping
export const DOM_CODE_TO_SCANCODE = {
  Escape: 1,
  F1: 59, F2: 60, F3: 61, F4: 62, F5: 63, F6: 64,
  F7: 65, F8: 66, F9: 67, F10: 68, F11: 87, F12: 88,
  PrintScreen: 0x0E37,
  ScrollLock: 0x0046,
  ScrolLock: 0x0046,
  Pause: 0x0E45,

  Backquote: 41,
  Digit1: 2, Digit2: 3, Digit3: 4, Digit4: 5, Digit5: 6,
  Digit6: 7, Digit7: 8, Digit8: 9, Digit9: 10, Digit0: 11,
  Minus: 12, Equal: 13, Backspace: 14,
  Insert: 0x0E52, Home: 0x0E47, PageUp: 0x0E49,
  NumLock: 69, NumpadDivide: 0x0E35, NumpadMultiply: 55, NumpadSubtract: 74,

  Tab: 15,
  KeyQ: 16, KeyW: 17, KeyE: 18, KeyR: 19, KeyT: 20,
  KeyY: 21, KeyU: 22, KeyI: 23, KeyO: 24, KeyP: 25,
  BracketLeft: 26, BracketRight: 27, Backslash: 43,
  Delete: 0x0E53, End: 0x0E4F, PageDown: 0x0E51,
  Numpad7: 71, Numpad8: 72, Numpad9: 73, NumpadAdd: 78,

  CapsLock: 58,
  KeyA: 30, KeyS: 31, KeyD: 32, KeyF: 33, KeyG: 34,
  KeyH: 35, KeyJ: 36, KeyK: 37, KeyL: 38,
  Semicolon: 39, Quote: 40, Enter: 28,
  Numpad4: 75, Numpad5: 76, Numpad6: 77,

  ShiftLeft: 42,
  KeyZ: 44, KeyX: 45, KeyC: 46, KeyV: 47, KeyB: 48, KeyN: 49, KeyM: 50,
  Comma: 51, Period: 52, Slash: 53,
  ShiftRight: 54,
  ArrowUp: 0xE048,
  Numpad1: 79, Numpad2: 80, Numpad3: 81, NumpadEnter: 0x0E1C,

  ControlLeft: 29, MetaLeft: 0x0E5B, AltLeft: 56, Space: 57,
  AltRight: 0x0E38, MetaRight: 0x0E5C, ContextMenu: 0x0E5D, ControlRight: 0x0E1D,
  ArrowLeft: 0xE04B, ArrowDown: 0xE050, ArrowRight: 0xE04D,
  Numpad0: 82, NumpadDecimal: 83,
};

export const THEMES = {
  obsidian: {
    id: "obsidian",
    name: "Obsidian Mono",
    keySurface: "#20242A",
    keyText: "#F1F5F9",
    accent: "#F1F5F9",
    pressedText: "#0F172A",
    border: "#3C4450",
    ledCore: "#34D399",
    ledRing: "#144734",
  },
  "warm-sand": {
    id: "warm-sand",
    name: "Warm Sand",
    keySurface: "#241F1B",
    keyText: "#F7EDE8",
    accent: "#E6BE97",
    pressedText: "#24180E",
    border: "#4A3F35",
    ledCore: "#7BE0A3",
    ledRing: "#1C4D2B",
  },
  "esports-crimson": {
    id: "esports-crimson",
    name: "Esports Crimson",
    keySurface: "#1B1B1F",
    keyText: "#F4F4F5",
    accent: "#C81E3A",
    pressedText: "#FFFFFF",
    border: "#3F3F46",
    ledCore: "#FB7185",
    ledRing: "#5B1424",
  },
  "cyber-cyan": {
    id: "cyber-cyan",
    name: "Cyber Cyan",
    keySurface: "#131D27",
    keyText: "#E2F1FF",
    accent: "#38BDF8",
    pressedText: "#082032",
    border: "#2B4A66",
    ledCore: "#38BDF8",
    ledRing: "#0D3A54",
  },
  "sakura-dusk": {
    id: "sakura-dusk",
    name: "Sakura Dusk",
    keySurface: "#231A25",
    keyText: "#FDF2F8",
    accent: "#F49BC7",
    pressedText: "#2A0D1C",
    border: "#52394E",
    ledCore: "#F9A8D4",
    ledRing: "#5B2142",
  },
  "frost-light": {
    id: "frost-light",
    name: "Frost Light",
    keySurface: "#F8FAFC",
    keyText: "#1E293B",
    accent: "#1E293B",
    pressedText: "#F8FAFC",
    border: "#CBD5E1",
    ledCore: "#10B981",
    ledRing: "#D1FAE5",
  },
};

export const PRESET_ALIASES = {
  full100: "dawnstreamkit-full100.json",
  "tkl-mouse": "dawnstreamkit-tkl-mouse.json",
  tkl: "dawnstreamkit-tkl-mouse.json",
  full: "dawnstreamkit-wasd-mouse.json",
  "zxcv-mouse": "dawnstreamkit-wasd-zxcv-mouse.json",
  "wasd-zxcv-mouse": "dawnstreamkit-wasd-zxcv-mouse.json",
  zxcv: "dawnstreamkit-wasd-zxcv.json",
  "wasd-zxcv": "dawnstreamkit-wasd-zxcv.json",
  nomove: "dawnstreamkit-wasd-mouse-nomove.json",
  compact: "dawnstreamkit-wasd-compact-mouse.json",
  wasd: "dawnstreamkit-wasd-only.json",
  mouse: "dawnstreamkit-mouse-only.json",
  osu: "dawnstreamkit-osu-std.json",
  "osu-std": "dawnstreamkit-osu-std.json",
  "osu-mouse": "dawnstreamkit-osu-mouse.json",
  "osu-4k": "dawnstreamkit-osu-4k.json",
  mania4k: "dawnstreamkit-osu-4k.json",
};

export const PRESETS = [
  {
    filename: "dawnstreamkit-full100.json",
    alias: "full100",
    label: "Full-Size 100% (104 Keys)",
    isFullFamily: true,
    defaultZones: { fn: true, nav: true, num: true, mouse: false },
    defaultDims: "1150 x 328 px",
  },
  {
    filename: "dawnstreamkit-tkl-mouse.json",
    alias: "tkl-mouse",
    label: "TKL 80% + Mouse",
    isFullFamily: true,
    defaultZones: { fn: true, nav: true, num: false, mouse: true },
    defaultDims: "1138 x 328 px",
  },
  {
    filename: "dawnstreamkit-wasd-mouse.json",
    alias: "full",
    label: "Gaming WASD + Mouse + Dot",
    isFullFamily: false,
    defaultDims: "628 x 294 px",
  },
  {
    filename: "dawnstreamkit-wasd-zxcv-mouse.json",
    alias: "zxcv-mouse",
    label: "WASD + ZXCV + Mouse",
    isFullFamily: false,
    defaultDims: "628 x 366 px",
  },
  {
    filename: "dawnstreamkit-wasd-zxcv.json",
    alias: "zxcv",
    label: "WASD + ZXCV Only",
    isFullFamily: false,
    defaultDims: "424 x 366 px",
  },
  {
    filename: "dawnstreamkit-wasd-mouse-nomove.json",
    alias: "nomove",
    label: "Gaming WASD + Mouse (Clean Palm)",
    isFullFamily: false,
    defaultDims: "628 x 294 px",
  },
  {
    filename: "dawnstreamkit-wasd-compact-mouse.json",
    alias: "compact",
    label: "Compact WASD + Mouse",
    isFullFamily: false,
    defaultDims: "556 x 294 px",
  },
  {
    filename: "dawnstreamkit-wasd-only.json",
    alias: "wasd",
    label: "Gaming WASD Only",
    isFullFamily: false,
    defaultDims: "424 x 294 px",
  },
  {
    filename: "dawnstreamkit-mouse-only.json",
    alias: "mouse",
    label: "Mouse + Dot Only",
    isFullFamily: false,
    defaultDims: "208 x 294 px",
  },
  {
    filename: "dawnstreamkit-osu-std.json",
    alias: "osu-std",
    label: "osu! Standard (Z / X)",
    isFullFamily: false,
    defaultDims: "194 x 108 px",
  },
  {
    filename: "dawnstreamkit-osu-mouse.json",
    alias: "osu-mouse",
    label: "osu! Standard + Mouse",
    isFullFamily: false,
    defaultDims: "398 x 294 px",
  },
  {
    filename: "dawnstreamkit-osu-4k.json",
    alias: "osu-4k",
    label: "osu! Mania 4K (D F J K)",
    isFullFamily: false,
    defaultDims: "328 x 100 px",
  },
];

export function resolvePreset(layoutParam) {
  const raw = (layoutParam || "").trim();
  const targetName = PRESET_ALIASES[raw.toLowerCase()] || raw;
  return PRESETS.find((p) => p.filename === targetName) || PRESETS[0];
}

function makeWasdMouseElements(mx, my, withDot) {
  const body = {
    id: "mouse_body",
    type: 0,
    pos: [mx, my],
    z_level: 0,
    w: 176,
    h: 262,
    spriteName: withDot ? "mouse_body_pad" : "mouse_body_clean",
  };
  const btns = [
    { id: "lmb", type: 3, code: 1, pos: [mx + 14, my + 4], z_level: 1, w: 76, h: 106, label: "LMB" },
    { id: "rmb", type: 3, code: 2, pos: [mx + 94, my + 4], z_level: 1, w: 76, h: 106, label: "RMB" },
    { id: "mb5", type: 3, code: 5, pos: [mx + 7, my + 115], z_level: 1, w: 14, h: 37, label: "MB5" },
    { id: "mb4", type: 3, code: 4, pos: [mx + 7, my + 154], z_level: 1, w: 14, h: 37, label: "MB4" },
  ];
  const top = [{ id: "wheel", type: 4, pos: [mx + 79, my + 26], z_level: 2, w: 26, h: 60 }];
  if (withDot) {
    top.push({
      id: "mouse_dot",
      type: 9,
      pos: [mx + 84, my + 180],
      z_level: 2,
      w: 16,
      h: 16,
      mouse_type: 0,
      mouse_radius: 22,
    });
  }
  return { staticEls: [body], btns, top };
}

function wasdKey(name, px, py) {
  const sp = WASD_KEYS[name];
  return {
    id: name,
    type: 1,
    code: sp.code,
    pos: [px, py],
    z_level: 1,
    w: sp.w,
    h: sp.h,
    label: sp.label,
    kind: sp.kind,
  };
}

function fullWasdKeyList() {
  return [
    wasdKey("esc", 16, 16), wasdKey("tilde", 74, 16),
    wasdKey("1", 128, 16), wasdKey("2", 200, 16), wasdKey("3", 272, 16), wasdKey("4", 344, 16),
    wasdKey("tab", 16, 70), wasdKey("q", 128, 70), wasdKey("w", 200, 70), wasdKey("e", 272, 70), wasdKey("r", 344, 70),
    wasdKey("shift", 16, 142), wasdKey("a", 128, 142), wasdKey("s", 200, 142), wasdKey("d", 272, 142), wasdKey("f", 344, 142),
    wasdKey("ctrl", 16, 214), wasdKey("alt", 128, 214), wasdKey("space", 200, 214),
  ];
}

function compactWasdKeyList() {
  return [
    wasdKey("tab", 16, 43), wasdKey("q", 128, 43), wasdKey("w", 200, 43), wasdKey("e", 272, 43),
    wasdKey("shift", 16, 115), wasdKey("a", 128, 115), wasdKey("s", 200, 115), wasdKey("d", 272, 115),
    wasdKey("ctrl", 16, 187), wasdKey("space", 128, 187),
  ];
}

function wasdZxcvKeyList() {
  return [
    wasdKey("esc", 16, 16), wasdKey("tilde", 74, 16),
    wasdKey("1", 128, 16), wasdKey("2", 200, 16), wasdKey("3", 272, 16), wasdKey("4", 344, 16),
    wasdKey("tab", 16, 70), wasdKey("q", 128, 70), wasdKey("w", 200, 70), wasdKey("e", 272, 70), wasdKey("r", 344, 70),
    wasdKey("caps", 16, 142), wasdKey("a", 128, 142), wasdKey("s", 200, 142), wasdKey("d", 272, 142), wasdKey("f", 344, 142),
    wasdKey("shift", 16, 214), wasdKey("z", 128, 214), wasdKey("x", 200, 214), wasdKey("c", 272, 214), wasdKey("v", 344, 214),
    wasdKey("ctrl", 16, 286), wasdKey("alt", 128, 286), wasdKey("space", 200, 286),
  ];
}

function osuKey(id, label, code, px, py, size = 76) {
  return {
    id,
    type: 1,
    code,
    pos: [px, py],
    z_level: 1,
    w: size,
    h: size,
    label,
    kind: "hero",
  };
}

function osuStdKeyList(offsetY = 16) {
  return [
    osuKey("z", "Z", 44, 16, offsetY, 76),
    osuKey("x", "X", 45, 102, offsetY, 76),
  ];
}

function osu4kKeyList() {
  return [
    osuKey("d", "D", 32, 16, 16, 68),
    osuKey("f", "F", 33, 92, 16, 68),
    osuKey("j", "J", 36, 168, 16, 68),
    osuKey("k", "K", 37, 244, 16, 68),
  ];
}

export function buildLayoutConfig(presetOrId, options = {}) {
  const preset = typeof presetOrId === "string" ? resolvePreset(presetOrId) : (presetOrId || PRESETS[0]);
  const hiddenKeys = options.hiddenKeys instanceof Set ? options.hiddenKeys : new Set(options.hiddenKeys || []);
  const customLabels = options.customLabels || {};
  const customColors = options.customColors || {};

  let rawStatic = [];
  let rawInteractive = [];
  let rawTop = [];
  let overlayW = 628;
  let overlayH = 294;
  let flags = 0;
  let zones = null;

  if (preset.isFullFamily) {
    zones = {
      fn: options.zones?.fn ?? preset.defaultZones.fn,
      nav: options.zones?.nav ?? preset.defaultZones.nav,
      num: options.zones?.num ?? preset.defaultZones.num,
      mouse: options.zones?.mouse ?? preset.defaultZones.mouse,
    };

    const yShift = zones.fn ? 0 : -52;
    let rightEdge = 760; // main block ends at x=760
    let navDx = 0;
    if (zones.nav) {
      navDx = 0;
      rightEdge = 922;
    }
    let numDx = 0;
    if (zones.num) {
      const targetNumX = rightEdge + 18;
      numDx = targetNumX - 940;
      rightEdge = targetNumX + 194;
    }

    for (const k of FULL104_KEYS) {
      if (k.inFnRow && !zones.fn) continue;
      if (k.zone !== "main" && !zones[k.zone]) continue;
      const dx = k.zone === "nav" ? navDx : (k.zone === "num" ? numDx : 0);
      const keyColor = customColors[k.id] ? normalizeHex(customColors[k.id], "") : "";
      rawInteractive.push({
        id: k.id,
        type: 1,
        code: k.code,
        pos: [k.x + dx, k.y + yShift],
        z_level: 1,
        w: k.w,
        h: k.h,
        label: customLabels[k.id] || k.label,
        kind: k.kind,
        keyColor: keyColor || null,
      });
    }

    overlayH = zones.fn ? 328 : 276;

    if (zones.mouse) {
      const mx = rightEdge + 24;
      const my = Math.floor((overlayH - 262) / 2);
      const m = makeWasdMouseElements(mx, my, true);
      rawStatic.push(...m.staticEls);
      rawInteractive.push(...m.btns);
      rawTop.push(...m.top);
      rightEdge = mx + 176;
      flags = 8;
    }

    overlayW = rightEdge + 16;
  } else {
    if (preset.alias === "full") {
      const m = makeWasdMouseElements(436, 16, true);
      rawStatic = m.staticEls;
      rawInteractive = [...fullWasdKeyList(), ...m.btns];
      rawTop = m.top;
      overlayW = 628;
      overlayH = 294;
      flags = 8;
    } else if (preset.alias === "zxcv-mouse") {
      const m = makeWasdMouseElements(436, 52, true);
      rawStatic = m.staticEls;
      rawInteractive = [...wasdZxcvKeyList(), ...m.btns];
      rawTop = m.top;
      overlayW = 628;
      overlayH = 366;
      flags = 8;
    } else if (preset.alias === "zxcv") {
      rawInteractive = wasdZxcvKeyList();
      overlayW = 424;
      overlayH = 366;
      flags = 0;
    } else if (preset.alias === "nomove") {
      const m = makeWasdMouseElements(436, 16, false);
      rawStatic = m.staticEls;
      rawInteractive = [...fullWasdKeyList(), ...m.btns];
      rawTop = m.top;
      overlayW = 628;
      overlayH = 294;
      flags = 0;
    } else if (preset.alias === "compact") {
      const m = makeWasdMouseElements(364, 16, true);
      rawStatic = m.staticEls;
      rawInteractive = [...compactWasdKeyList(), ...m.btns];
      rawTop = m.top;
      overlayW = 556;
      overlayH = 294;
      flags = 8;
    } else if (preset.alias === "wasd") {
      rawInteractive = fullWasdKeyList();
      overlayW = 424;
      overlayH = 294;
      flags = 0;
    } else if (preset.alias === "osu-std") {
      rawInteractive = osuStdKeyList(16);
      overlayW = 194;
      overlayH = 108;
      flags = 0;
    } else if (preset.alias === "osu-mouse") {
      const m = makeWasdMouseElements(206, 16, true);
      rawStatic = m.staticEls;
      rawInteractive = [...osuStdKeyList(109), ...m.btns];
      rawTop = m.top;
      overlayW = 398;
      overlayH = 294;
      flags = 8;
    } else if (preset.alias === "osu-4k") {
      rawInteractive = osu4kKeyList();
      overlayW = 328;
      overlayH = 100;
      flags = 0;
    } else {
      const m = makeWasdMouseElements(16, 16, true);
      rawStatic = m.staticEls;
      rawInteractive = m.btns;
      rawTop = m.top;
      overlayW = 208;
      overlayH = 294;
      flags = 8;
    }

    for (const el of rawInteractive) {
      if (customLabels[el.id]) el.label = customLabels[el.id];
      if (el.type === 1 && customColors[el.id]) {
        const keyColor = normalizeHex(customColors[el.id], "");
        if (keyColor) el.keyColor = keyColor;
      }
    }
  }

  // Record interactive key controls (including hidden ones for Customize Mode hit-testing)
  const allControls = rawInteractive
    .filter((el) => el.type === 1)
    .map((el) => ({
      id: el.id,
      label: el.label,
      x: el.pos[0],
      y: el.pos[1],
      w: el.w,
      h: el.h,
      hidden: hiddenKeys.has(el.id),
      keyColor: el.keyColor || null,
    }));

  const visibleElements = [...rawStatic, ...rawInteractive, ...rawTop].filter(
    (el) => el.type !== 1 || !hiddenKeys.has(el.id)
  );

  return {
    preset,
    isFullFamily: preset.isFullFamily,
    zones,
    allControls,
    config: {
      default_width: 0,
      default_height: 0,
      space_h: 0,
      space_v: 0,
      flags,
      overlay_width: overlayW,
      overlay_height: overlayH,
      elements: visibleElements,
    },
  };
}

export function cleanObsConfig(layoutConfig) {
  return {
    default_width: 0,
    default_height: 0,
    space_h: 0,
    space_v: 0,
    flags: layoutConfig.flags,
    overlay_width: layoutConfig.overlay_width,
    overlay_height: layoutConfig.overlay_height,
    elements: layoutConfig.elements.map((el) => {
      const out = {
        id: el.id,
        type: el.type,
        pos: [...el.pos],
        z_level: el.z_level,
        mapping: [...el.mapping],
      };
      if (el.code !== undefined) out.code = el.code;
      if (el.mouse_type !== undefined) out.mouse_type = el.mouse_type;
      if (el.mouse_radius !== undefined) out.mouse_radius = el.mouse_radius;
      return out;
    }),
  };
}

// --- Color & Contrast Math ---

export function normalizeHex(value, fallback = "#FFFFFF") {
  if (typeof value !== "string") return fallback;
  const cleaned = value.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return `#${cleaned.toUpperCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const exp = cleaned.split("").map((c) => c + c).join("");
    return `#${exp.toUpperCase()}`;
  }
  return fallback;
}

export function hexToRgb(hex) {
  const h = normalizeHex(hex, "#000000").slice(1);
  return {
    r: Number.parseInt(h.slice(0, 2), 16),
    g: Number.parseInt(h.slice(2, 4), 16),
    b: Number.parseInt(h.slice(4, 6), 16),
  };
}

export function rgbToHex(r, g, b) {
  const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function mixHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t,
  );
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function rgbaStr(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function buildPaletteTokens(cfg) {
  const base = THEMES[cfg.theme] || THEMES.obsidian;
  const keySurface = normalizeHex(cfg.keySurface, base.keySurface);
  const keyText = normalizeHex(cfg.keyText, base.keyText);
  const accent = normalizeHex(cfg.accent, base.accent);
  const pressedText = normalizeHex(cfg.pressedText, base.pressedText);
  const border = normalizeHex(cfg.border, base.border);

  const isLightKeycap = relativeLuminance(keySurface) > 0.42;
  const isLightAccent = relativeLuminance(accent) > 0.45;

  return {
    keySurface,
    surfaceTop: isLightKeycap ? mixHex(keySurface, "#FFFFFF", 0.35) : mixHex(keySurface, "#FFFFFF", 0.09),
    surfaceBot: isLightKeycap ? mixHex(keySurface, "#CBD5E1", 0.38) : mixHex(keySurface, "#000000", 0.25),
    heroSurfaceTop: isLightKeycap ? mixHex(keySurface, accent, 0.05) : mixHex(keySurface, accent, 0.08),
    heroSurfaceBot: isLightKeycap ? mixHex(keySurface, "#CBD5E1", 0.42) : mixHex(keySurface, "#000000", 0.30),
    chassis: isLightKeycap ? mixHex(keySurface, "#64748B", 0.35) : mixHex(keySurface, "#000000", 0.62),
    highlight: isLightKeycap ? "#FFFFFF" : mixHex(keySurface, "#FFFFFF", 0.28),
    keyText,
    secText: mixHex(keyText, keySurface, 0.12),
    modText: mixHex(keyText, keySurface, 0.22),
    border,
    borderHero: mixHex(border, accent, 0.42),
    accent,
    accentTop: mixHex(accent, "#FFFFFF", isLightAccent ? 0.25 : 0.16),
    accentBot: mixHex(accent, "#000000", isLightAccent ? 0.14 : 0.22),
    accentRim: mixHex(accent, "#FFFFFF", 0.55),
    accentBase: mixHex(accent, "#000000", 0.58),
    pressedText,
    mouseShellTop: isLightKeycap ? mixHex(keySurface, "#FFFFFF", 0.2) : mixHex(keySurface, "#FFFFFF", 0.04),
    mouseShellMid: isLightKeycap ? mixHex(keySurface, "#E2E8F0", 0.45) : mixHex(keySurface, "#000000", 0.18),
    mouseShellBot: isLightKeycap ? mixHex(keySurface, "#CBD5E1", 0.58) : mixHex(keySurface, "#000000", 0.42),
    mouseRecess: isLightKeycap ? mixHex(keySurface, "#94A3B8", 0.42) : mixHex(keySurface, "#000000", 0.68),
    padBgOuter: isLightKeycap ? mixHex(keySurface, "#CBD5E1", 0.52) : mixHex(keySurface, "#000000", 0.72),
    padBgInner: isLightKeycap ? mixHex(keySurface, "#E2E8F0", 0.35) : mixHex(keySurface, "#FFFFFF", 0.04),
    ledCore: base.ledCore,
    ledRing: base.ledRing,
    keyStyle: resolveKeyStyle(cfg.keyStyle),
    radius: Math.max(4, Math.min(14, Number(cfg.radius ?? 10))),
    opacity: Math.max(0.5, Math.min(1, Number(cfg.opacity ?? 1))),
  };
}

function buildKeyPaletteOverride(basePal, keyColor) {
  const c = normalizeHex(keyColor, "");
  if (!c) return basePal;
  const isLightKeycap = relativeLuminance(basePal.keySurface) > 0.42;
  const isLightAccent = relativeLuminance(c) > 0.45;
  const pressedText =
    contrastRatio("#111214", c) >= contrastRatio("#FFFFFF", c) ? "#111214" : "#FFFFFF";
  return {
    ...basePal,
    surfaceTop: isLightKeycap ? mixHex(basePal.surfaceTop, c, 0.14) : mixHex(basePal.surfaceTop, c, 0.16),
    surfaceBot: isLightKeycap ? mixHex(basePal.surfaceBot, c, 0.12) : mixHex(basePal.surfaceBot, c, 0.14),
    heroSurfaceTop: isLightKeycap ? mixHex(basePal.keySurface, c, 0.18) : mixHex(basePal.keySurface, c, 0.20),
    heroSurfaceBot: isLightKeycap ? mixHex(basePal.surfaceBot, c, 0.16) : mixHex(basePal.surfaceBot, c, 0.16),
    border: mixHex(basePal.border, c, 0.72),
    borderHero: mixHex(basePal.border, c, 0.85),
    accent: c,
    accentTop: mixHex(c, "#FFFFFF", isLightAccent ? 0.25 : 0.16),
    accentBot: mixHex(c, "#000000", isLightAccent ? 0.14 : 0.22),
    accentRim: mixHex(c, "#FFFFFF", 0.55),
    accentBase: mixHex(c, "#000000", 0.58),
    pressedText,
    customKeyAccent: c,
  };
}

// --- Canvas 2D Drawing Primitives ---

function roundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
}

function traceMouseShell(ctx, ox, oy) {
  const p = (lx, ly) => [ox + lx, oy + ly];
  ctx.beginPath();
  ctx.moveTo(...p(92, 4));
  ctx.bezierCurveTo(...p(140, 4), ...p(164, 14), ...p(169, 36));
  ctx.bezierCurveTo(...p(170, 58), ...p(170, 86), ...p(167, 114));
  ctx.bezierCurveTo(...p(165, 134), ...p(164, 148), ...p(166, 174));
  ctx.bezierCurveTo(...p(169, 204), ...p(164, 232), ...p(144, 248));
  ctx.bezierCurveTo(...p(128, 257), ...p(110, 258), ...p(92, 258));
  ctx.bezierCurveTo(...p(74, 258), ...p(56, 257), ...p(40, 248));
  ctx.bezierCurveTo(...p(20, 232), ...p(15, 204), ...p(18, 174));
  ctx.bezierCurveTo(...p(20, 148), ...p(19, 134), ...p(17, 114));
  ctx.bezierCurveTo(...p(14, 86), ...p(14, 58), ...p(15, 36));
  ctx.bezierCurveTo(...p(20, 14), ...p(44, 4), ...p(92, 4));
  ctx.closePath();
}

function traceMouseButtonPaddle(ctx, x, y, mirrored) {
  const p = (lx, ly) => [x + (mirrored ? 76 - lx : lx), y + ly];
  ctx.beginPath();
  ctx.moveTo(...p(72.2, 1.8));
  ctx.quadraticCurveTo(...p(74.8, 1.8), ...p(74.8, 4.4));
  ctx.lineTo(...p(74.8, 15.0));
  ctx.bezierCurveTo(...p(74.8, 17.5), ...p(72.5, 18.0), ...p(69.5, 18.0));
  ctx.bezierCurveTo(...p(63.2, 18.0), ...p(60.6, 22.5), ...p(60.6, 31.0));
  ctx.lineTo(...p(60.6, 73.0));
  ctx.bezierCurveTo(...p(60.6, 81.5), ...p(63.2, 86.0), ...p(69.5, 86.0));
  ctx.bezierCurveTo(...p(72.5, 86.0), ...p(74.8, 86.5), ...p(74.8, 89.0));
  ctx.lineTo(...p(74.8, 101.0));
  ctx.quadraticCurveTo(...p(74.8, 103.8), ...p(72.0, 103.8));
  ctx.bezierCurveTo(...p(44.0, 103.8), ...p(18.0, 101.5), ...p(2.6, 97.5));
  ctx.bezierCurveTo(...p(1.4, 76.0), ...p(1.4, 52.0), ...p(2.4, 32.0));
  ctx.bezierCurveTo(...p(7.5, 11.5), ...p(32.0, 2.2), ...p(72.2, 1.8));
  ctx.closePath();
}

function traceMouseSideButton(ctx, x, y, isUpper, pressed) {
  const depth = pressed ? 5.6 : 7.8;
  ctx.beginPath();
  if (isUpper) {
    const outerMid = 10.75 - depth;
    const outerBot = 12.08 - depth;
    ctx.moveTo(x + 10.25, y + 1.5);
    ctx.bezierCurveTo(x + 11.35, y + 12.5, x + 12.15, y + 24.5, x + 12.08, y + 35.5);
    ctx.lineTo(x + outerBot + 2.6, y + 35.5);
    ctx.quadraticCurveTo(x + outerBot, y + 35.5, x + outerBot, y + 32.5);
    ctx.bezierCurveTo(x + 12.15 - depth, y + 22.5, x + 11.45 - depth, y + 12.0, x + outerMid, y + 5.2);
    ctx.quadraticCurveTo(x + outerMid, y + 1.5, x + outerMid + 3.4, y + 1.5);
    ctx.lineTo(x + 10.25, y + 1.5);
  } else {
    const outerTop = 12.0 - depth;
    const outerBot = 10.7 - depth;
    ctx.moveTo(x + 12.0, y + 1.5);
    ctx.bezierCurveTo(x + 11.65, y + 11.5, x + 10.6, y + 23.5, x + 10.2, y + 35.5);
    ctx.lineTo(x + outerBot + 3.4, y + 35.5);
    ctx.quadraticCurveTo(x + outerBot, y + 35.5, x + outerBot, y + 31.8);
    ctx.bezierCurveTo(x + 11.2 - depth, y + 23.0, x + 11.8 - depth, y + 13.0, x + outerTop, y + 4.5);
    ctx.quadraticCurveTo(x + outerTop, y + 1.5, x + outerTop + 2.6, y + 1.5);
  }
  ctx.closePath();
}

function drawClippedCell(ctx, x, y, w, h, fn) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  fn();
  ctx.restore();
}

function drawKeyIndicatorAndLabel(ctx, spec, x, w, h, fy, fh, fw, pressed, pal) {
  const { label, kind, id } = spec;
  const compact = h <= 46;
  let textCy = fy + fh * 0.51;

  if (kind === "hero" || spec.keyColor) {
    const bw = w <= 48 ? 10 : 14;
    const by = fy + fh - (w <= 48 ? 4.0 : 5.2);
    roundedRectPath(ctx, x + (w - bw) / 2, by, bw, 2, 1);
    ctx.fillStyle = pressed ? rgbaStr(pal.pressedText, 0.45) : rgbaStr(pal.accent, 0.75);
    ctx.fill();
    if (w <= 48) textCy -= 1.2;
  } else if (id === "space") {
    const bw = Math.min(54, Math.round(w * 0.2));
    roundedRectPath(ctx, x + (w - bw) / 2, fy + fh - 5.2, bw, 2, 1);
    ctx.fillStyle = pressed ? rgbaStr(pal.pressedText, 0.42) : rgbaStr(pal.accent, 0.48);
    ctx.fill();
    textCy -= 2.0;
  }

  const ARROW_GLYPHS = {
    "\u25B2": "up",
    "\u25BC": "down",
    "\u25C4": "left",
    "\u25BA": "right",
  };
  const textColor = pressed
    ? pal.pressedText
    : (kind === "hero" || spec.keyColor ? pal.keyText : (kind === "sec" ? pal.secText : pal.modText));

  const txt = String(label ?? "");
  const arrowDir = ARROW_GLYPHS[txt];
  if (arrowDir) {
    const cx = x + w / 2;
    const cy = textCy;
    const r = compact ? 4.3 : 5.2;
    const h2 = compact ? 3.7 : 4.4;
    ctx.beginPath();
    if (arrowDir === "up") {
      ctx.moveTo(cx, cy - h2);
      ctx.lineTo(cx + r, cy + h2);
      ctx.lineTo(cx - r, cy + h2);
    } else if (arrowDir === "down") {
      ctx.moveTo(cx, cy + h2);
      ctx.lineTo(cx + r, cy - h2);
      ctx.lineTo(cx - r, cy - h2);
    } else if (arrowDir === "left") {
      ctx.moveTo(cx - h2, cy);
      ctx.lineTo(cx + h2, cy - r);
      ctx.lineTo(cx + h2, cy + r);
    } else {
      ctx.moveTo(cx + h2, cy);
      ctx.lineTo(cx - h2, cy - r);
      ctx.lineTo(cx - h2, cy + r);
    }
    ctx.closePath();
    ctx.fillStyle = textColor;
    ctx.fill();
    ctx.lineWidth = 0.85;
    ctx.lineJoin = "round";
    ctx.strokeStyle = textColor;
    ctx.stroke();
    return;
  }

  const isShort = txt.length <= 1;
  const isCondensed = !isShort;
  let fontSize;
  if (kind === "hero" && isShort) {
    fontSize = w <= 48 ? 15.5 : 22;
  } else if (isShort) {
    fontSize = compact ? (h <= 42 ? 13 : 14.5) : 19;
  } else if (compact) {
    fontSize = w <= 48 ? 10.5 : 11.8;
  } else {
    fontSize = 13.0;
  }

  const family = isCondensed
    ? '"Bahnschrift SemiCondensed", Bahnschrift, "Segoe UI", system-ui, sans-serif'
    : 'Bahnschrift, "Segoe UI", system-ui, sans-serif';
  const weight = isShort ? 700 : 600;
  const maxW = fw - 5;

  ctx.font = `${weight} ${fontSize}px ${family}`;
  while (fontSize > 7.5 && ctx.measureText(txt).width > maxW) {
    fontSize -= 0.75;
    ctx.font = `${weight} ${fontSize}px ${family}`;
  }

  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(txt, x + w / 2, textCy + 0.5);
}

function drawKeycapCell(ctx, spec, x, y, pressed, basePal) {
  const pal = spec.keyColor ? buildKeyPaletteOverride(basePal, spec.keyColor) : basePal;
  const { w, h, kind } = spec;
  const compact = h <= 46;
  const rxOuter = compact ? Math.max(4, Math.min(8, pal.radius - 2)) : pal.radius;
  const rxFace = Math.max(3, rxOuter - 2);

  drawClippedCell(ctx, x, y, w, h, () => {
    ctx.globalAlpha = pal.opacity;

    if (pal.keyStyle === "flat") {
      const fx = x + 1;
      const fy = y + 1;
      const fw = w - 2;
      const fh = h - 2;
      roundedRectPath(ctx, fx, fy, fw, fh, rxOuter);
      if (pressed) {
        ctx.fillStyle = pal.accent;
      } else {
        ctx.fillStyle = spec.keyColor ? mixHex(pal.keySurface, pal.accent, 0.16) : pal.keySurface;
      }
      ctx.fill();
      ctx.lineWidth = pressed ? 1.3 : 1.25;
      ctx.strokeStyle = pressed ? pal.accentRim : (spec.keyColor || kind === "hero" ? pal.borderHero : pal.border);
      ctx.stroke();
      drawKeyIndicatorAndLabel(ctx, spec, x, w, h, fy, fh, fw - 4, pressed, pal);
      return;
    }

    if (pal.keyStyle === "outline") {
      const fx = x + 1.25;
      const fy = y + 1.25;
      const fw = w - 2.5;
      const fh = h - 2.5;
      roundedRectPath(ctx, fx, fy, fw, fh, rxOuter);
      if (pressed) {
        ctx.fillStyle = pal.accent;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = pal.accentRim;
      } else {
        ctx.fillStyle = rgbaStr(spec.keyColor ? pal.accent : pal.keySurface, spec.keyColor ? 0.16 : 0.28);
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = spec.keyColor ? pal.accent : (kind === "hero" ? pal.borderHero : pal.border);
      }
      ctx.stroke();
      drawKeyIndicatorAndLabel(ctx, spec, x, w, h, fy, fh, fw - 4, pressed, pal);
      return;
    }

    const ox = x + 0.75;
    const oy = y + 0.75;
    const ow = w - 1.5;
    const oh = h - 1.5;

    const insetX = compact ? 2.4 : 3.2;
    const topPad = pressed ? (compact ? 3.8 : 4.8) : (compact ? 2.2 : 2.8);
    const botLoss = pressed ? (compact ? 6.2 : 7.8) : (compact ? 7.4 : 9.2);
    const fx = x + insetX;
    const fy = y + topPad;
    const fw = w - insetX * 2;
    const fh = h - botLoss;

    // Outer base & skirt
    roundedRectPath(ctx, ox, oy, ow, oh, rxOuter);
    ctx.fillStyle = pressed ? pal.accentBase : pal.chassis;
    ctx.fill();
    ctx.lineWidth = pressed ? 1.3 : 1.15;
    ctx.strokeStyle = pressed ? pal.accentRim : (kind === "hero" || spec.keyColor ? pal.borderHero : pal.border);
    ctx.stroke();

    // Raised top face
    roundedRectPath(ctx, fx, fy, fw, fh, rxFace);
    const g = ctx.createLinearGradient(0, fy, 0, fy + fh);
    if (pressed) {
      g.addColorStop(0, pal.accentTop);
      g.addColorStop(0.55, pal.accent);
      g.addColorStop(1, pal.accentBot);
    } else if (kind === "hero" || spec.keyColor) {
      g.addColorStop(0, pal.heroSurfaceTop);
      g.addColorStop(1, pal.heroSurfaceBot);
    } else {
      g.addColorStop(0, pal.surfaceTop);
      g.addColorStop(1, pal.surfaceBot);
    }
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = pressed ? rgbaStr(pal.accentRim, 0.85) : rgbaStr(pal.border, 0.85);
    ctx.stroke();

    // Top inner specular highlight
    ctx.beginPath();
    ctx.moveTo(fx + rxFace, fy + 0.85);
    ctx.lineTo(fx + fw - rxFace, fy + 0.85);
    ctx.lineWidth = 0.9;
    ctx.lineCap = "round";
    ctx.strokeStyle = pressed ? rgbaStr("#FFFFFF", 0.65) : rgbaStr(pal.highlight, 0.75);
    ctx.stroke();

    drawKeyIndicatorAndLabel(ctx, spec, x, w, h, fy, fh, fw, pressed, pal);
  });
}

function drawMouseBodyCell(ctx, ox, oy, variant, pal) {
  const w = 176;
  const h = 262;
  const cx = ox + 92;

  drawClippedCell(ctx, ox, oy, w, h, () => {
    ctx.globalAlpha = pal.opacity;

    if (pal.keyStyle !== "outline") {
      ctx.save();
      ctx.translate(0, 1.5);
      traceMouseShell(ctx, ox, oy);
      ctx.fillStyle = rgbaStr("#000000", pal.keyStyle === "flat" ? 0.2 : 0.35);
      ctx.fill();
      ctx.restore();
    }

    traceMouseShell(ctx, ox, oy);
    if (pal.keyStyle === "flat") {
      ctx.fillStyle = pal.keySurface;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = pal.border;
      ctx.stroke();
    } else if (pal.keyStyle === "outline") {
      ctx.fillStyle = rgbaStr(pal.keySurface, 0.3);
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = pal.border;
      ctx.stroke();
    } else {
      const sg = ctx.createLinearGradient(0, oy + 4, 0, oy + 258);
      sg.addColorStop(0, pal.mouseShellTop);
      sg.addColorStop(0.55, pal.mouseShellMid);
      sg.addColorStop(1, pal.mouseShellBot);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = pal.border;
      ctx.stroke();
    }

    ctx.strokeStyle = rgbaStr(pal.border, pal.keyStyle === "sculpted" ? 0.52 : 0.38);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ox + 23, oy + 126);
    ctx.bezierCurveTo(ox + 21, oy + 165, ox + 22, oy + 216, ox + 48, oy + 241);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ox + 161, oy + 126);
    ctx.bezierCurveTo(ox + 163, oy + 165, ox + 162, oy + 216, ox + 136, oy + 241);
    ctx.stroke();

    if (pal.keyStyle !== "outline") {
      ctx.beginPath();
      ctx.moveTo(ox + 16, oy + 106);
      ctx.quadraticCurveTo(cx, oy + 116, ox + 168, oy + 106);
      ctx.lineTo(ox + 169, oy + 40);
      ctx.bezierCurveTo(ox + 164, oy + 14, ox + 138, oy + 5, cx, oy + 5);
      ctx.bezierCurveTo(ox + 46, oy + 5, ox + 20, oy + 14, ox + 15, oy + 40);
      ctx.closePath();
      ctx.fillStyle =
        pal.keyStyle === "flat" ? mixHex(pal.keySurface, pal.chassis, 0.42) : pal.mouseRecess;
      ctx.fill();
    }

    roundedRectPath(ctx, ox + 75, oy + 21, 34, 70, 14);
    if (pal.keyStyle === "outline") {
      ctx.fillStyle = rgbaStr(pal.keySurface, 0.22);
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = pal.border;
    } else if (pal.keyStyle === "flat") {
      ctx.fillStyle = mixHex(pal.keySurface, pal.chassis, 0.52);
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = rgbaStr(pal.border, 0.8);
    } else {
      ctx.fillStyle = pal.chassis;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgbaStr(pal.border, 0.7);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(ox + 17, oy + 106);
    ctx.quadraticCurveTo(cx, oy + 116, ox + 167, oy + 106);
    ctx.lineWidth = pal.keyStyle === "outline" ? 1.25 : 1.1;
    ctx.strokeStyle = pal.border;
    ctx.stroke();

    roundedRectPath(ctx, cx - 8, oy + 117.5, 16, 5, 2.5);
    ctx.fillStyle = pal.keyStyle === "outline" ? rgbaStr(pal.ledRing, 0.45) : pal.ledRing;
    ctx.fill();
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = rgbaStr(pal.ledCore, pal.keyStyle === "outline" ? 0.75 : 0.45);
    ctx.stroke();

    roundedRectPath(ctx, cx - 4.5, oy + 119, 9, 2, 1);
    ctx.fillStyle = pal.ledCore;
    ctx.fill();

    if (variant === "pad") {
      const px = ox + 50;
      const py = oy + 146;
      const cyPad = oy + 188;

      roundedRectPath(ctx, px, py, 84, 84, Math.min(16, pal.radius + 6));
      if (pal.keyStyle === "outline") {
        ctx.fillStyle = rgbaStr(pal.keySurface, 0.2);
        ctx.fill();
        ctx.lineWidth = 1.3;
      } else if (pal.keyStyle === "flat") {
        ctx.fillStyle = mixHex(pal.keySurface, pal.chassis, 0.32);
        ctx.fill();
        ctx.lineWidth = 1.2;
      } else {
        const pg = ctx.createRadialGradient(cx, cyPad, 4, cx, cyPad, 52);
        pg.addColorStop(0, pal.padBgInner);
        pg.addColorStop(1, pal.padBgOuter);
        ctx.fillStyle = pg;
        ctx.fill();
        ctx.lineWidth = 1.2;
      }
      ctx.strokeStyle = pal.border;
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([14, 8, 6, 8]);
      ctx.beginPath();
      ctx.arc(cx, cyPad, 27, 0, Math.PI * 2);
      ctx.strokeStyle = rgbaStr(pal.border, 0.85);
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cyPad, 14, 0, Math.PI * 2);
      ctx.strokeStyle = rgbaStr(pal.border, 0.55);
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.strokeStyle = rgbaStr(pal.border, 0.9);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      [
        [cx - 34, cyPad, cx - 21, cyPad],
        [cx + 21, cyPad, cx + 34, cyPad],
        [cx, cyPad - 34, cx, cyPad - 21],
        [cx, cyPad + 21, cx, cyPad + 34],
      ].forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      ctx.beginPath();
      ctx.arc(cx, cyPad, 2, 0, Math.PI * 2);
      ctx.fillStyle = pal.border;
      ctx.fill();
    } else {
      const cyEmb = oy + 186;
      ctx.save();
      ctx.setLineDash([18, 10, 7, 10]);
      ctx.beginPath();
      ctx.arc(cx, cyEmb, 34, 0, Math.PI * 2);
      ctx.strokeStyle = rgbaStr(pal.border, 0.8);
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cyEmb, 22, 0, Math.PI * 2);
      ctx.strokeStyle = rgbaStr(pal.border, 0.65);
      ctx.lineWidth = 0.9;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 12, cyEmb);
      ctx.lineTo(cx - 6, cyEmb);
      ctx.lineTo(cx - 3, cyEmb - 8);
      ctx.lineTo(cx + 2, cyEmb + 8);
      ctx.lineTo(cx + 6, cyEmb - 3);
      ctx.lineTo(cx + 9, cyEmb);
      ctx.lineTo(cx + 12, cyEmb);
      ctx.strokeStyle = rgbaStr(pal.accent, 0.88);
      ctx.lineWidth = 1.9;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  });
}

function drawMouseButtonCell(ctx, spec, x, y, pressed, pal) {
  const { id, w, h } = spec;
  if (id === "lmb" || id === "rmb") {
    const mirrored = id === "rmb";
    const label = id.toUpperCase();
    const dy = pressed ? 1.5 : 0;
    drawClippedCell(ctx, x, y, w, h, () => {
      ctx.globalAlpha = pal.opacity;
      traceMouseButtonPaddle(ctx, x, y + dy, mirrored);
      if (pal.keyStyle === "flat") {
        ctx.fillStyle = pressed ? pal.accent : pal.keySurface;
        ctx.fill();
        ctx.lineWidth = pressed ? 1.3 : 1.25;
        ctx.strokeStyle = pressed ? pal.accentRim : pal.border;
      } else if (pal.keyStyle === "outline") {
        ctx.fillStyle = pressed ? pal.accent : rgbaStr(pal.keySurface, 0.28);
        ctx.fill();
        ctx.lineWidth = pressed ? 1.35 : 1.6;
        ctx.strokeStyle = pressed ? pal.accentRim : pal.border;
      } else {
        const g = ctx.createLinearGradient(0, y + dy, 0, y + dy + h);
        if (pressed) {
          g.addColorStop(0, pal.accentTop);
          g.addColorStop(1, pal.accentBot);
        } else {
          g.addColorStop(0, pal.surfaceTop);
          g.addColorStop(1, pal.surfaceBot);
        }
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = pressed ? 1.3 : 1.2;
        ctx.strokeStyle = pressed ? pal.accentRim : pal.border;
      }
      ctx.stroke();

      ctx.font = '600 11.5px "Bahnschrift SemiCondensed", Bahnschrift, "Segoe UI", sans-serif';
      ctx.fillStyle = pressed ? pal.pressedText : rgbaStr(pal.modText, 0.8);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + (mirrored ? 45 : 31), y + 58 + dy);
    });
  } else {
    drawClippedCell(ctx, x, y, w, h, () => {
      ctx.globalAlpha = pal.opacity;
      traceMouseSideButton(ctx, x, y, id === "mb5", pressed);
      ctx.lineJoin = "round";
      if (pal.keyStyle === "flat") {
        ctx.fillStyle = pressed ? pal.accent : pal.keySurface;
        ctx.fill();
        ctx.lineWidth = pressed ? 1.25 : 1.2;
        ctx.strokeStyle = pressed ? pal.accentRim : pal.border;
      } else if (pal.keyStyle === "outline") {
        ctx.fillStyle = pressed ? pal.accent : rgbaStr(pal.keySurface, 0.28);
        ctx.fill();
        ctx.lineWidth = pressed ? 1.3 : 1.5;
        ctx.strokeStyle = pressed ? pal.accentRim : pal.border;
      } else {
        if (pressed) {
          const g = ctx.createLinearGradient(0, y + 1.5, 0, y + 35.5);
          g.addColorStop(0, pal.accentTop);
          g.addColorStop(1, pal.accentBot);
          ctx.fillStyle = g;
          ctx.fill();
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = pal.accentRim;
        } else {
          const g = ctx.createLinearGradient(x + 2.5, 0, x + 12.2, 0);
          g.addColorStop(0, pal.surfaceTop);
          g.addColorStop(0.68, pal.surfaceBot);
          g.addColorStop(1, pal.chassis);
          ctx.fillStyle = g;
          ctx.fill();
          ctx.lineWidth = 1.15;
          ctx.strokeStyle = pal.border;
        }
      }
      ctx.stroke();
    });
  }
}

function drawWheelQuad(ctx, wx, wy, ww, wh, pal) {
  for (const [idx, pressed] of [[0, false], [1, true]]) {
    const fx = wx + idx * (ww + INNER_BORDER);
    drawClippedCell(ctx, fx, wy, ww, wh, () => {
      ctx.globalAlpha = pal.opacity;
      roundedRectPath(ctx, fx + 2, wy + 2, ww - 4, wh - 4, 9);
      if (pal.keyStyle === "flat") {
        ctx.fillStyle = pressed ? pal.accent : pal.keySurface;
        ctx.fill();
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = pressed ? pal.accentRim : pal.border;
      } else if (pal.keyStyle === "outline") {
        ctx.fillStyle = pressed ? pal.accent : rgbaStr(pal.keySurface, 0.28);
        ctx.fill();
        ctx.lineWidth = pressed ? 1.3 : 1.5;
        ctx.strokeStyle = pressed ? pal.accentRim : pal.border;
      } else {
        const g = ctx.createLinearGradient(fx, 0, fx + ww, 0);
        if (pressed) {
          g.addColorStop(0, pal.accentBot);
          g.addColorStop(0.5, pal.accentTop);
          g.addColorStop(1, pal.accentBot);
        } else {
          g.addColorStop(0, pal.surfaceBot);
          g.addColorStop(0.5, pal.surfaceTop);
          g.addColorStop(1, pal.surfaceBot);
        }
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = pressed ? pal.accentRim : pal.border;
      }
      ctx.stroke();

      for (let ry = wy + 12; ry < wy + wh - 10; ry += 6) {
        if (pal.keyStyle === "flat") {
          ctx.beginPath();
          ctx.moveTo(fx + 6, ry);
          ctx.lineTo(fx + ww - 6, ry);
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.strokeStyle = pressed ? rgbaStr(pal.pressedText, 0.48) : rgbaStr(pal.border, 0.9);
          ctx.stroke();
        } else if (pal.keyStyle === "outline") {
          ctx.beginPath();
          ctx.moveTo(fx + 6.5, ry);
          ctx.lineTo(fx + ww - 6.5, ry);
          ctx.lineWidth = 1.2;
          ctx.lineCap = "round";
          ctx.strokeStyle = pressed ? rgbaStr(pal.pressedText, 0.55) : rgbaStr(pal.border, 0.82);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(fx + 6, ry);
          ctx.lineTo(fx + ww - 6, ry);
          ctx.lineWidth = 1.8;
          ctx.lineCap = "round";
          ctx.strokeStyle = pressed ? rgbaStr(pal.pressedText, 0.52) : pal.chassis;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(fx + 6, ry + 1.4);
          ctx.lineTo(fx + ww - 6, ry + 1.4);
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = pressed ? rgbaStr(pal.accentRim, 0.75) : rgbaStr(pal.highlight, 0.7);
          ctx.stroke();
        }
      }
    });
  }

  for (const [idx, dir] of [[2, "up"], [3, "down"]]) {
    const fx = wx + idx * (ww + INNER_BORDER);
    const cx = fx + ww / 2;
    drawClippedCell(ctx, fx, wy, ww, wh, () => {
      const barY = dir === "up" ? wy + 3.5 : wy + wh - 5.5;
      roundedRectPath(ctx, fx + 4.5, barY, ww - 9, 2.4, 1.2);
      ctx.fillStyle = pal.accentRim;
      ctx.fill();

      const drawChevron = (y0, offset) => {
        ctx.beginPath();
        if (dir === "up") {
          ctx.moveTo(cx - 5, y0 + 5 + offset);
          ctx.lineTo(cx, y0 - 0.5 + offset);
          ctx.lineTo(cx + 5, y0 + 5 + offset);
        } else {
          ctx.moveTo(cx - 5, y0 - 5 - offset);
          ctx.lineTo(cx, y0 + 0.5 - offset);
          ctx.lineTo(cx + 5, y0 - 5 - offset);
        }
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 3.0;
        ctx.strokeStyle = rgbaStr(pal.chassis, 0.65);
        ctx.stroke();
        ctx.lineWidth = 1.9;
        ctx.strokeStyle = offset === 0 ? pal.accentRim : pal.accent;
        ctx.stroke();
      };

      const base = dir === "up" ? wy + 13 : wy + wh - 13;
      drawChevron(base, 0);
      drawChevron(base, 6);
    });
  }
}

function drawMouseDotCell(ctx, x, y, w, h, pal) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  drawClippedCell(ctx, x, y, w, h, () => {
    if (pal.keyStyle === "outline") {
      ctx.beginPath();
      ctx.arc(cx, cy, 5.0, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = pal.accent;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      return;
    }

    if (pal.keyStyle === "flat") {
      ctx.beginPath();
      ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = pal.accentRim;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = pal.pressedText;
      ctx.fill();
      return;
    }

    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 6.8);
    g.addColorStop(0, rgbaStr(pal.accent, 0.55));
    g.addColorStop(0.3, rgbaStr(pal.accent, 0.38));
    g.addColorStop(1, rgbaStr(pal.accent, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 6.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 4.0, 0, Math.PI * 2);
    ctx.fillStyle = pal.accent;
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = pal.accentRim;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = pal.pressedText;
    ctx.fill();
  });
}

// --- Dynamic Shelf Atlas Packer (guaranteed 3px transparent gutters) ---

export function buildPackedAtlasForConfigs(layoutConfigs, themeConfig, targetCanvas = null) {
  const pal = buildPaletteTokens(themeConfig);
  const OUTER_PAD = 12;
  const COL_GAP = 10;
  const ROW_GAP = 12;
  const MAX_ROW_W = 1060;

  const spriteMap = new Map();
  const spriteList = [];

  for (const cfg of layoutConfigs) {
    for (const el of cfg.elements) {
      let key;
      let cellW;
      let cellH;
      let kindType;

      if (el.type === 1) {
        key = `k:${el.w}x${el.h}:${el.kind || "sec"}:${el.id === "space" ? "sp" : ""}:${el.label}:${el.keyColor || ""}`;
        cellW = el.w;
        cellH = el.h * 2 + INNER_BORDER;
        kindType = "key";
      } else if (el.type === 3) {
        key = `mb:${el.id}:${el.w}x${el.h}`;
        cellW = el.w;
        cellH = el.h * 2 + INNER_BORDER;
        kindType = "mbtn";
      } else if (el.type === 4) {
        key = `wh:${el.w}x${el.h}`;
        cellW = el.w * 4 + INNER_BORDER * 3;
        cellH = el.h;
        kindType = "wheel";
      } else if (el.type === 9) {
        key = `dot:${el.w}x${el.h}`;
        cellW = el.w;
        cellH = el.h;
        kindType = "dot";
      } else {
        key = `st:${el.spriteName}:${el.w}x${el.h}`;
        cellW = el.w;
        cellH = el.h;
        kindType = "static";
      }

      let entry = spriteMap.get(key);
      if (!entry) {
        entry = { key, kindType, el: { ...el }, cellW, cellH, x: 0, y: 0 };
        spriteMap.set(key, entry);
        spriteList.push(entry);
      }
      el._spriteRef = entry;
    }
  }

  // Shelf layout: keep keyboard buttons grouped cleanly before mouse components
  const orderRank = { key: 0, mbtn: 1, wheel: 2, dot: 3, static: 4 };
  spriteList.sort((a, b) => (orderRank[a.kindType] - orderRank[b.kindType]));

  let cursorX = OUTER_PAD;
  let cursorY = OUTER_PAD;
  let rowH = 0;
  let maxUsedW = OUTER_PAD * 2;
  let prevGroup = null;

  for (const item of spriteList) {
    const groupChange = prevGroup === "key" && item.kindType !== "key";
    if (groupChange || (cursorX > OUTER_PAD && cursorX + item.cellW + OUTER_PAD > MAX_ROW_W)) {
      cursorY += rowH + ROW_GAP;
      cursorX = OUTER_PAD;
      rowH = 0;
    }
    item.x = cursorX;
    item.y = cursorY;
    cursorX += item.cellW + COL_GAP;
    rowH = Math.max(rowH, item.cellH);
    maxUsedW = Math.max(maxUsedW, cursorX - COL_GAP + OUTER_PAD);
    prevGroup = item.kindType;
  }

  const atlasW = Math.max(256, maxUsedW);
  const atlasH = Math.max(128, cursorY + rowH + OUTER_PAD);

  const canvas = targetCanvas || document.createElement("canvas");
  canvas.width = atlasW;
  canvas.height = atlasH;
  const ctx = canvas.getContext("2d", { alpha: true });
  ctx.clearRect(0, 0, atlasW, atlasH);

  for (const item of spriteList) {
    const sp = item.el;
    if (item.kindType === "key") {
      drawKeycapCell(ctx, sp, item.x, item.y, false, pal);
      drawKeycapCell(ctx, sp, item.x, item.y + sp.h + INNER_BORDER, true, pal);
    } else if (item.kindType === "mbtn") {
      drawMouseButtonCell(ctx, sp, item.x, item.y, false, pal);
      drawMouseButtonCell(ctx, sp, item.x, item.y + sp.h + INNER_BORDER, true, pal);
    } else if (item.kindType === "wheel") {
      drawWheelQuad(ctx, item.x, item.y, sp.w, sp.h, pal);
    } else if (item.kindType === "dot") {
      drawMouseDotCell(ctx, item.x, item.y, sp.w, sp.h, pal);
    } else if (item.kindType === "static") {
      const variant = sp.spriteName === "mouse_body_clean" ? "clean" : "pad";
      drawMouseBodyCell(ctx, item.x, item.y, variant, pal);
    }
  }

  for (const cfg of layoutConfigs) {
    for (const el of cfg.elements) {
      const ref = el._spriteRef;
      el.mapping = [ref.x, ref.y, el.w, el.h];
      delete el._spriteRef;
    }
  }

  return canvas;
}

export function buildPackedAtlas(layoutConfig, themeConfig, targetCanvas = null) {
  return buildPackedAtlasForConfigs([layoutConfig], themeConfig, targetCanvas);
}

export function packPresetFamily(activePreset, customOptions, themeConfig) {
  const currentBuilt = buildLayoutConfig(activePreset, customOptions);
  const packList = [{ filename: "dawnstreamkit-custom.json", built: currentBuilt }];

  if (activePreset.isFullFamily) {
    const variants = [
      ["dawnstreamkit-full100.json", "full100", { fn: true, nav: true, num: true, mouse: false }],
      ["dawnstreamkit-full100-mouse.json", "full100", { fn: true, nav: true, num: true, mouse: true }],
      ["dawnstreamkit-tkl.json", "tkl-mouse", { fn: true, nav: true, num: false, mouse: false }],
      ["dawnstreamkit-tkl-mouse.json", "tkl-mouse", { fn: true, nav: true, num: false, mouse: true }],
      ["dawnstreamkit-60-compact.json", "full100", { fn: false, nav: false, num: false, mouse: false }],
      ["dawnstreamkit-60-mouse.json", "full100", { fn: false, nav: false, num: false, mouse: true }],
    ];
    for (const [fname, pAlias, zones] of variants) {
      packList.push({
        filename: fname,
        built: buildLayoutConfig(pAlias, {
          zones,
          hiddenKeys: customOptions.hiddenKeys,
          customLabels: customOptions.customLabels,
          customColors: customOptions.customColors,
        }),
      });
    }
  } else {
    for (const p of PRESETS.filter((item) => !item.isFullFamily)) {
      packList.push({
        filename: p.filename,
        built: buildLayoutConfig(p, {
          hiddenKeys: customOptions.hiddenKeys,
          customLabels: customOptions.customLabels,
          customColors: customOptions.customColors,
        }),
      });
    }
  }

  const atlasCanvas = buildPackedAtlasForConfigs(
    packList.map((entry) => entry.built.config),
    themeConfig
  );

  return {
    atlasCanvas,
    files: packList.map((entry) => ({
      filename: entry.filename,
      config: cleanObsConfig(entry.built.config),
    })),
  };
}

export function syncReleaseTrails(prevSet, nextSet, trailsMap, now, trailMs) {
  if (!trailsMap) return;
  if (trailMs <= 0) {
    trailsMap.clear();
    return;
  }
  for (const code of prevSet) {
    if (!nextSet.has(code)) trailsMap.set(code, now);
  }
  for (const code of nextSet) {
    trailsMap.delete(code);
  }
}

export function composeFrame(ctx, atlasCanvas, layoutCfg, state, options = {}) {
  const scale = Number(options.scale ?? 1);
  const now = Number(options.now ?? performance.now());
  const trailMs = Math.max(0, Number(options.trailMs ?? 0));
  const pressDepth = Math.max(0, Math.min(3, Number(options.pressDepth ?? 0)));
  const w = layoutCfg.overlay_width;
  const h = layoutCfg.overlay_height;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, w, h);

  let hasActiveTrails = false;

  for (const el of layoutCfg.elements) {
    const [mx, my, mw, mh] = el.mapping;
    const [px, py] = el.pos;

    if (el.type === 1 || el.type === 3) {
      const isKey = el.type === 1;
      const activeSet = isKey ? state.keys : state.mouse;
      const trails = isKey ? state.keyTrails : state.mouseTrails;
      const pressed = activeSet.has(el.code);
      const dy =
        el.id === "mb4" || el.id === "mb5"
          ? 0
          : el.id === "lmb" || el.id === "rmb"
            ? Math.min(1, pressDepth)
            : pressDepth;

      if (pressed) {
        if (trails) trails.delete(el.code);
        ctx.drawImage(atlasCanvas, mx, my + mh + INNER_BORDER, mw, mh, px, py + dy, mw, mh);
      } else {
        ctx.drawImage(atlasCanvas, mx, my, mw, mh, px, py, mw, mh);
        const relTime = trails && trailMs > 0 ? trails.get(el.code) : undefined;
        if (relTime !== undefined) {
          const elapsed = now - relTime;
          if (elapsed < trailMs) {
            const alpha = Math.max(0, Math.min(1, 1 - elapsed / trailMs));
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.drawImage(atlasCanvas, mx, my + mh + INNER_BORDER, mw, mh, px, py + dy * alpha, mw, mh);
            ctx.restore();
            hasActiveTrails = true;
          } else {
            trails.delete(el.code);
          }
        }
      }
    } else if (el.type === 4) {
      const midPressed = state.mouse.has(3);
      const baseX = midPressed ? mx + mw + INNER_BORDER : mx;
      ctx.drawImage(atlasCanvas, baseX, my, mw, mh, px, py, mw, mh);

      if (state.wheelActive && state.wheelDir) {
        const ovIdx = state.wheelDir === "up" ? 2 : (state.wheelDir === "down" ? 3 : 0);
        if (ovIdx > 0) {
          const ovX = mx + ovIdx * (mw + INNER_BORDER);
          ctx.drawImage(atlasCanvas, ovX, my, mw, mh, px, py, mw, mh);
        }
      }
    } else if (el.type === 9) {
      const radius = Number(el.mouse_radius || 22);
      const ox = px + (state.dotX || 0) * radius;
      const oy = py + (state.dotY || 0) * radius;
      ctx.drawImage(atlasCanvas, mx, my, mw, mh, ox, oy, mw, mh);
    } else {
      ctx.drawImage(atlasCanvas, mx, my, mw, mh, px, py, mw, mh);
    }
  }

  return hasActiveTrails;
}
