# DAWNSTREAMKIT

[![CI](https://github.com/Dawnistrator/DAWNSTREAMKIT/actions/workflows/ci.yml/badge.svg)](https://github.com/Dawnistrator/DAWNSTREAMKIT/actions/workflows/ci.yml)
[![Live Web Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-2ea44f)](https://dawnistrator.github.io/DAWNSTREAMKIT/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Open-source **OBS Studio** and **Streamlabs Desktop** Input Overlay Studio featuring a **customizable 104-key Full-Size ANSI layout**, **Multi-Profile Auto-Save & JSON Import/Export**, **Per-Key Accent Colors**, **Keycap Style Presets** (`Sculpted 3D`, `Flat Matte`, `Outline`), **Smooth Press Feel**, **Keyboard Zone Toggles**, client-side **OBS Pack (`.zip`)** export, and a read-only **Windows Raw Input** local bridge.

## Highlights

- **104-Key Full-Size & Modular Zones (`index.html`)**: Start from **Full-Size 100%** (`1150x328`), **TKL 80% + Mouse** (`1138x328`), **WASD + ZXCV + Mouse** (`628x366`), **osu!** (`Standard Z/X`, `Standard + Mouse`, `Mania 4K`), or toggle **Function Row**, **Nav & Arrows**, **Numpad**, and **Attach Mouse** live.
- **8 Curated Game Presets (`js/profile-store.js`)**: One-click color-coded profiles for **Genshin Impact**, **Zenless Zone Zero**, **Honkai: Star Rail**, **Wuthering Waves**, **Valorant**, **Counter-Strike 2**, **Apex Legends**, and **Fortnite**.
- **Interactive Key Customizer (Labels, Per-Key Colors, & Visibility)**: Enable **Customize Keys** and click any key on the preview canvas to rename its label (for example `SPACE` -> `JUMP`), assign a custom per-key accent color, or hide unused keys. Changes sync live to the Browser Source URL and OBS `.zip` export.
- **Multi-Profile Auto-Save & Starter Templates (`js/profile-store.js`)**: Automatically persists your layout, custom key colors/labels, theme, and physics settings in `localStorage`. Switch profiles quickly, start from built-in templates (`Full-Size Studio`, `FPS Tactical`, `Minimalist TKL Outline`), or import/export portable profile `.json` files.
- **Keycap Styles, Smooth Press Feel, & WCAG Contrast Readout**: Switch between **Sculpted 3D**, **Flat Matte**, and **Outline** keycap styles, tune press depth (`0-3 px`) and release fade trail (`0-240 ms`), pick from 6 curated themes or 5 live hex pickers with WCAG contrast checks, and inspect the live Sprite Atlas.
- **GitHub Pages Ready (`Web Demo Mode`)**: Runs directly as a static website (`index.html` and `overlay.html?demo=1`) using browser keyboard and mouse events.
- **Dynamic 3 px Shelf Atlas & OBS Pack (`.zip`)**: Generates a custom `dawnstreamkit-overlay.png` with strict `3 px` sprite gutters and clean `input-overlay` v5.0.6 JSON presets directly in the browser via a pure JavaScript CRC32 STORE ZIP builder.
- **Read-Only Windows Raw Input Bridge (`bridge/dawnstreamkit_bridge.py`)**: Uses Windows `RegisterRawInputDevices` (`RIDEV_INPUTSINK`) via Python stdlib `ctypes` on `127.0.0.1:16899` covering all 104 ANSI scan codes (`0xE0xx` arrows, `0x0E45` Pause, Numpad, F1-F12), 5 mouse buttons, scroll wheel, and relative mouse deltas. Zero global hooks, zero synthetic input injection, and zero game process access.

## Presets Included

| Preset | Dimensions | `flags` | Description |
| :--- | :--- | :---: | :--- |
| `dawnstreamkit-full100.json` | `1150 x 328` | `0` | Full-Size 100% ANSI keyboard (all 104 keys) |
| `dawnstreamkit-tkl-mouse.json` | `1138 x 328` | `8` | TKL 80% keyboard + gaming mouse & orbital tracking dot |
| `dawnstreamkit-wasd-mouse.json` | `628 x 294` | `8` | Gaming WASD cluster (`ESC`, `~`, `1-4`, `TAB`, `QWER`, `SHIFT`, `ASDF`, `CTRL`, `ALT`, `SPACE`) + Mouse + Dot |
| `dawnstreamkit-wasd-zxcv-mouse.json` | `628 x 366` | `8` | Extended WASD + ZXCV (`ESC`, `~`, `1-4`, `TAB`, `QWER`, `CAPS`, `ASDF`, `SHIFT`, `ZXCV`, `CTRL`, `ALT`, `SPACE`) + Mouse + Dot |
| `dawnstreamkit-wasd-zxcv.json` | `424 x 366` | `0` | Extended WASD + ZXCV keyboard cluster only |
| `dawnstreamkit-wasd-mouse-nomove.json` | `628 x 294` | `0` | Gaming WASD cluster + clean minimalist mouse |
| `dawnstreamkit-wasd-compact-mouse.json` | `556 x 294` | `8` | Compact WASD (`TAB`, `QWE`, `SHIFT`, `ASD`, `CTRL`, `SPACE`) + Mouse |
| `dawnstreamkit-wasd-only.json` | `424 x 294` | `0` | Gaming WASD keyboard cluster only |
| `dawnstreamkit-mouse-only.json` | `208 x 294` | `8` | Gaming mouse + orbital tracking dot only |
| `dawnstreamkit-osu-std.json` | `194 x 108` | `0` | osu! Standard (`Z`, `X`) minimalist rhythm pair |
| `dawnstreamkit-osu-mouse.json` | `398 x 294` | `8` | osu! Standard (`Z`, `X`) + gaming mouse & orbital tracking dot |
| `dawnstreamkit-osu-4k.json` | `328 x 100` | `0` | osu! Mania 4K (`D`, `F`, `J`, `K`) bar |

## Quick Start

### 1. Live Web Demo (GitHub Pages / Static Hosting)
Try DAWNSTREAMKIT directly in your browser at **[dawnistrator.github.io/DAWNSTREAMKIT](https://dawnistrator.github.io/DAWNSTREAMKIT/)** (or open the standalone demo overlay at **[overlay.html?demo=1](https://dawnistrator.github.io/DAWNSTREAMKIT/overlay.html?demo=1)**) to test all 104 keys, customize zones/labels/colors/styles, manage profiles, and export your OBS Pack `.zip`. GitHub Pages deploys automatically via `.github/workflows/pages.yml` on pushes to `main`.

### 2. Streamlabs Desktop / OBS Browser Source (Windows Global Capture)
1. Launch `start-dawnstreamkit.bat` (or run `python bridge\dawnstreamkit_bridge.py`). Keep the terminal window open while streaming.
2. Open `http://127.0.0.1:16899/` to configure layout, zones, key styles, custom key labels/colors, and press physics, then click **Copy URL**.
3. In **Streamlabs Desktop** (or **OBS Studio**): **Sources** -> **+** -> **Browser Source**, paste the URL, enter the exact **Width** and **Height** shown in the Studio, set **FPS = 60**, and leave **Custom CSS** empty.

> **Note on Elevated Games & Anti-Cheat:** Windows UIPI blocks background input delivery from elevated Administrator processes to standard-user windows. Run `start-dawnstreamkit.bat` as Administrator when playing elevated titles (such as Genshin Impact, Honkai: Star Rail, or Zenless Zone Zero). For competitive games using strict kernel anti-cheat systems (such as Riot Vanguard), close the bridge or use OBS Studio directly.

### 3. OBS Studio Native Plugin (`univrsal/input-overlay` v5.0.6+)
1. Customize your layout and colors in DAWNSTREAMKIT Studio and click **Download OBS Pack (.zip)**.
2. Extract the archive.
3. In **OBS Studio**: **Sources** -> **+** -> **Input Overlay**.
4. Select `dawnstreamkit-overlay.png` as the **Overlay image file** and `dawnstreamkit-custom.json` (or any included `.json`) as the **Layout config file**.

## Architecture

```
Windows HID Input ──(read-only WM_INPUT)──> bridge/dawnstreamkit_bridge.py (127.0.0.1:16899)
                                                     │  GET /events (SSE)
                                                     ▼
dawnstreamkit-engine.js + profile-store.js ──> overlay.html / index.html (<canvas>)
                                                     │
                                                     └──> zip-builder.js ──> OBS Pack (.zip)
```

## Development & Verification

Run the full repository audit, JS syntax check, and 104-key bridge self-test on Windows:

```powershell
python scripts\verify_repo.py --run-self-test
```

Or run the bridge self-test directly:

```powershell
python bridge\dawnstreamkit_bridge.py --self-test
```

## License

MIT License. See [LICENSE](./LICENSE).
