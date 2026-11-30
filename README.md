# DAWNSTREAMKIT

[![CI](https://github.com/Dawnistrator/DAWNSTREAMKIT/actions/workflows/ci.yml/badge.svg)](https://github.com/Dawnistrator/DAWNSTREAMKIT/actions/workflows/ci.yml)
[![Live Web Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-2ea44f)](https://dawnistrator.github.io/DAWNSTREAMKIT/)
[![Security](https://img.shields.io/badge/Security-Read--Only_Raw_Input-blue.svg)](./SECURITY.md)
[![VirusTotal](https://img.shields.io/badge/VirusTotal-v1.0.0_Scan-2ea44f.svg)](https://www.virustotal.com/gui/file/5ad399af25f201b1afb7ea8efee7e99b4eac035aed7d42cc7c08d2b2794b1095)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Open-source **OBS Studio** and **Streamlabs Desktop** Input Overlay Studio featuring a **customizable 104-key Full-Size ANSI layout**, **WASD + ZXCV & osu! presets**, **8 Curated Game Profiles**, **Multi-Profile Auto-Save**, **Per-Key Accent Colors**, **Keycap Styles** (`Sculpted 3D`, `Flat Matte`, `Outline`), client-side **OBS Pack (`.zip`)** export, and an optional plain-text **Windows Raw Input** local bridge.

> **Zero-Download / Zero-Install Option:** You do **not** need to run any Python script or executable to use DAWNSTREAMKIT with OBS Studio. Open the Web Studio in your browser, customize colors and layouts, and click **Download OBS Pack (`.zip`)** to export purely static `.png`, `.json`, and `.txt` files for `univrsal/input-overlay`.

![DAWNSTREAMKIT Studio Workbench](./docs/studio-preview.png)

## Is This Safe? (Security, Privacy & Anti-Cheat)

Streamers and gamers are rightly cautious about anything that reads keyboard and mouse events. DAWNSTREAMKIT is built so you can verify everything before downloading or running a single file. Read the full policy in [`SECURITY.md`](./SECURITY.md).

| Mode | Runs Background Script? | Export / Network | Best For |
| :--- | :---: | :--- | :--- |
| **OBS Pack (`.zip`) + `input-overlay` Plugin** | **No** (browser only) | Static `.png` + `.json` + `.txt` | Maximum safety, strict kernel anti-cheat games (Valorant/Vanguard) |
| **Optional Local Bridge (`dawnstreamkit_bridge.py`)** | Optional single `.py` file | Loopback `127.0.0.1:16899` only | Streamlabs Desktop / OBS Browser Source without C++ plugins |

- **No Unsigned `.exe` Binaries:** The optional bridge is single-file, plain-text Python 3 stdlib (`bridge/dawnstreamkit_bridge.py`, zero external `pip` dependencies, zero compilation or obfuscation). Open it in any editor to inspect every line.
- **Read-Only Windows Raw Input (`WM_INPUT`):** Uses `RegisterRawInputDevices` (`RIDEV_INPUTSINK`) with **zero global hooks** (`SetWindowsHookEx`), **zero input injection** (`SendInput`), and **zero game process/memory access** (`OpenProcess` / `ReadProcessMemory`).
- **Zero Internet Requests & Zero Disk Logging:** Binds strictly to loopback `127.0.0.1` (`SO_EXCLUSIVEADDRUSE`), makes zero outbound requests, and holds key states only in RAM while keys are pressed.
- **Automated Audit & Release Checksums:** GitHub Actions runs [`scripts/verify_repo.py`](./scripts/verify_repo.py) on every commit and publishes SHA-256 checksums (`SHA256SUMS.txt`) alongside every GitHub Release. Inspect the public [`dawnstreamkit-v1.0.0.zip` VirusTotal scan report](https://www.virustotal.com/gui/file/5ad399af25f201b1afb7ea8efee7e99b4eac035aed7d42cc7c08d2b2794b1095).

## Highlights

- **104-Key Full-Size & Modular Zones (`index.html`)**: Start from **Full-Size 100%** (`1150x328`), **TKL 80% + Mouse** (`1138x328`), **WASD + ZXCV + Mouse** (`628x366`), **osu!** (`Standard Z/X`, `Standard + Mouse`, `Mania 4K`), or toggle **Function Row**, **Nav & Arrows**, **Numpad**, and **Attach Mouse** live.
- **8 Curated Game Presets (`js/profile-store.js`)**: One-click color-coded profiles for **Genshin Impact**, **Zenless Zone Zero**, **Honkai: Star Rail**, **Wuthering Waves**, **Valorant**, **Counter-Strike 2**, **Apex Legends**, and **Fortnite**.
- **Interactive Key Customizer (Labels, Per-Key Colors, & Visibility)**: Enable **Customize Keys** and click any key on the preview canvas to rename its label (for example `SPACE` -> `JUMP`), assign a custom per-key accent color, or hide unused keys.
- **Multi-Profile Auto-Save & Starter Templates**: Persists layouts, custom labels/colors, themes, and physics settings locally in `localStorage` with one-click JSON profile import/export (`dawnstreamkit-profile-v1`).
- **Keycap Styles, Smooth Press Feel, & WCAG Contrast Readout**: Switch between **Sculpted 3D**, **Flat Matte**, and **Outline**, tune press depth (`0-3 px`) and release fade trail (`0-240 ms`), pick from 6 WCAG AA themes or 5 live hex pickers, and inspect the live Sprite Atlas (`3 px` transparent gutters).

![Curated Game Presets and osu! Layouts](./docs/presets-showcase.png)

## Presets Included (12 Layouts + 8 Game Profiles)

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

### 1. Browser Studio & OBS Pack (Zero-Install, Native `univrsal/input-overlay`)
1. Open DAWNSTREAMKIT Studio in your browser (via **[dawnistrator.github.io/DAWNSTREAMKIT](https://dawnistrator.github.io/DAWNSTREAMKIT/)** or locally opening `index.html`).
2. Customize your layout, **Game Preset**, labels, and colors, then click **Download OBS Pack (`.zip`)**.
3. Extract the `.zip` and install [`univrsal/input-overlay`](https://github.com/univrsal/input-overlay) v5.0.6+ in **OBS Studio**.
4. In OBS: **Sources -> + -> Input Overlay**, pick `dawnstreamkit-overlay.png` and `dawnstreamkit-custom.json` (or any included layout `.json`).

### 2. Streamlabs Desktop / OBS Browser Source (Optional Local Bridge)
1. Launch `start-dawnstreamkit.bat` (or run `python bridge\dawnstreamkit_bridge.py`). Keep the terminal window open while streaming.
2. Open `http://127.0.0.1:16899/`, configure your overlay or pick a Game Preset, then click **Copy URL**.
3. In **Streamlabs Desktop** or **OBS Studio**: **Sources -> + -> Browser Source**, paste the URL, enter the exact **Width** and **Height** shown in the Studio, set **FPS = 60**, and leave **Custom CSS** empty.

> **Note on Elevated Games & Anti-Cheat:** Windows UIPI blocks background input delivery from elevated Administrator processes to standard-user windows. Run `start-dawnstreamkit.bat` as Administrator when playing elevated titles (such as Genshin Impact, Honkai: Star Rail, Zenless Zone Zero, or Wuthering Waves). For titles using strict kernel anti-cheat drivers (such as Riot Vanguard), close the bridge and use Option 1 (**OBS Pack `.zip`**) instead.

### 3. Verify Release Checksums & Run Local Self-Audit
When downloading a GitHub Release archive, compare its SHA-256 hash in PowerShell or inspect the public [`v1.0.0` VirusTotal scan report](https://www.virustotal.com/gui/file/5ad399af25f201b1afb7ea8efee7e99b4eac035aed7d42cc7c08d2b2794b1095):

```powershell
Get-FileHash .\dawnstreamkit-v1.0.0.zip -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
```

## Architecture

```
Windows HID Input -> (read-only WM_INPUT) -> bridge/dawnstreamkit_bridge.py (127.0.0.1:16899)
                                                  |  GET /events (SSE)
                                                  v
dawnstreamkit-engine.js + profile-store.js -> overlay.html / index.html (<canvas>)
                                                  |
                                                  +-> zip-builder.js -> OBS Pack (.zip)
```

## Development & Verification

Run the repository hygiene, JavaScript syntax, forbidden-API security audit, and 104-key Windows Raw Input bridge self-test:

```powershell
python scripts\verify_repo.py --require-node --run-self-test
```

## License

MIT License. See [LICENSE](./LICENSE).
