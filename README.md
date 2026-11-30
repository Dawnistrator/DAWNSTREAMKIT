# DAWNSTREAMKIT

[![CI](https://github.com/Dawnistrator/DAWNSTREAMKIT/actions/workflows/ci.yml/badge.svg)](https://github.com/Dawnistrator/DAWNSTREAMKIT/actions/workflows/ci.yml)
[![Live Web Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-2ea44f)](https://dawnistrator.github.io/DAWNSTREAMKIT/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Open-source **OBS Studio** and **Streamlabs Desktop** Input Overlay Studio featuring a **customizable 104-key Full-Size ANSI layout**, **Keyboard Zone Toggles** (Function Row, Nav/Arrows, Numpad, Mouse), **Interactive Key Customizer** (rename labels and hide/show keys), client-side **OBS Pack (`.zip`)** export, and a read-only **Windows Raw Input** local bridge.

## Highlights

- **104-Key Full-Size & Modular Zones (`index.html`)**: Start from **Full-Size 100%** (`1150x328`), **TKL 80% + Mouse** (`1138x328`), or toggle **Function Row**, **Nav & Arrows**, **Numpad**, and **Attach Mouse** live to create 60%, 75%, TKL, 100%, or keyboard+mouse layouts.
- **Interactive Key Customizer**: Enable **Customize Keys** and click any key on the preview canvas to rename its label (for example `SPACE` -> `JUMP`) or hide unused keys. Changes sync live to the Browser Source URL and OBS `.zip` export.
- **Live Themes & WCAG Contrast Readout**: 6 curated themes plus 5 hex color pickers, corner radius, opacity, mouse sensitivity, deadzone, and decay controls with real-time WCAG contrast feedback and inspectable Sprite Atlas mode.
- **GitHub Pages Ready (`Web Demo Mode`)**: Runs directly as a static website (`index.html` and `overlay.html?demo=1`) using browser keyboard and mouse events.
- **Dynamic 3 px Shelf Atlas & OBS Pack (`.zip`)**: Generates a custom `dawnstreamkit-overlay.png` with strict `3 px` sprite gutters and clean `input-overlay` v5.0.6 JSON presets directly in the browser via a pure JavaScript CRC32 STORE ZIP builder.
- **Read-Only Windows Raw Input Bridge (`bridge/dawnstreamkit_bridge.py`)**: Uses Windows `RegisterRawInputDevices` (`RIDEV_INPUTSINK`) via Python stdlib `ctypes` on `127.0.0.1:16899` covering all 104 ANSI scan codes (`0xE0xx` arrows, `0x0E45` Pause, Numpad, F1-F12), 5 mouse buttons, scroll wheel, and relative mouse deltas. Zero global hooks, zero synthetic input injection, and zero game process access.

## Presets Included

| Preset | Dimensions | `flags` | Description |
| :--- | :--- | :---: | :--- |
| `dawnstreamkit-full100.json` | `1150 x 328` | `0` | Full-Size 100% ANSI keyboard (all 104 keys) |
| `dawnstreamkit-tkl-mouse.json` | `1138 x 328` | `8` | TKL 80% keyboard + gaming mouse & orbital tracking dot |
| `dawnstreamkit-wasd-mouse.json` | `628 x 294` | `8` | Gaming WASD cluster (`ESC`, `~`, `1-4`, `TAB`, `QWER`, `SHIFT`, `ASDF`, `CTRL`, `ALT`, `SPACE`) + Mouse + Dot |
| `dawnstreamkit-wasd-mouse-nomove.json` | `628 x 294` | `0` | Gaming WASD cluster + clean minimalist mouse |
| `dawnstreamkit-wasd-compact-mouse.json` | `556 x 294` | `8` | Compact WASD (`TAB`, `QWE`, `SHIFT`, `ASD`, `CTRL`, `SPACE`) + Mouse |
| `dawnstreamkit-wasd-only.json` | `424 x 294` | `0` | Gaming WASD keyboard cluster only |
| `dawnstreamkit-mouse-only.json` | `208 x 294` | `8` | Gaming mouse + orbital tracking dot only |

## Quick Start

### 1. Live Web Demo (GitHub Pages / Static Hosting)
Try DAWNSTREAMKIT directly in your browser at **[dawnistrator.github.io/DAWNSTREAMKIT](https://dawnistrator.github.io/DAWNSTREAMKIT/)** (or open the standalone demo overlay at **[overlay.html?demo=1](https://dawnistrator.github.io/DAWNSTREAMKIT/overlay.html?demo=1)**) to test all 104 keys, customize zones/labels/themes, and export your OBS Pack `.zip`. GitHub Pages deploys automatically via `.github/workflows/pages.yml` on pushes to `main`.

### 2. Streamlabs Desktop / OBS Browser Source (Windows Global Capture)
1. Launch `start-dawnstreamkit.bat` (or run `python bridge\dawnstreamkit_bridge.py`). Keep the terminal window open while streaming.
2. Open `http://127.0.0.1:16899/` to configure layout, zones, custom key labels, and colors, then click **Copy URL**.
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
dawnstreamkit-engine.js (104-Key + Shelf Packer) ─> overlay.html / index.html (<canvas>)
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
