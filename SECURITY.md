# Security & Privacy Policy

DAWNSTREAMKIT is designed so streamers and players can verify every line of behavior before running anything on their PC.

## Zero-Download Option (Browser Only)

You can customize layouts, themes, key labels, and per-key colors directly in **DAWNSTREAMKIT Studio** inside a standard browser (or GitHub Pages) without downloading any script or executable:

- Exporting **OBS Pack (`.zip`)** runs 100% client-side in your browser and produces only static files (`dawnstreamkit-overlay.png`, `dawnstreamkit-*.json`, and `HOW-TO-USE.txt`) for the open-source [`univrsal/input-overlay`](https://github.com/univrsal/input-overlay) OBS plugin.
- No Python script, background process, or executable is needed when using the **OBS Pack (`.zip`)** workflow.

## Optional Local Bridge (`bridge/dawnstreamkit_bridge.py`)

If you prefer a **Browser Source** in Streamlabs Desktop or OBS Studio with global capture outside browser focus, DAWNSTREAMKIT provides an optional local Python bridge (`bridge/dawnstreamkit_bridge.py`).

To remain transparent and easily auditable:

1. **Plain-Text Standard Library Only:** Written in single-file Python 3 using only the standard library (`ctypes`, `http.server`, `socket`, `threading`, `json`). Zero third-party packages, zero compiled unsigned `.exe` binaries, and zero code obfuscation.
2. **Loopback Network Only (`127.0.0.1`):** Binds exclusively to `127.0.0.1` (default port `16899`, enforced via `allow_reuse_address = False` and `SO_EXCLUSIVEADDRUSE` on Windows). It never opens external sockets, makes zero outbound internet requests, and collects zero telemetry.
3. **Zero Disk Logging:** Pressed key codes, mouse buttons, wheel events, and relative cursor deltas are kept transiently in memory (`state.keys` / `state.mouse`) only while held, streamed to connected local Browser Source clients over `/events` (SSE), and cleared on release. Nothing is ever written to disk.
4. **Read-Only Windows Raw Input (`WM_INPUT`):** Registers keyboard (`UsagePage=1, Usage=6`) and mouse (`UsagePage=1, Usage=2`) with `RIDEV_INPUTSINK`. It does **not** install global hooks (`SetWindowsHookEx`), does **not** inject synthetic input (`SendInput`, `keybd_event`, `mouse_event`), and does **not** open or read any game process memory (`OpenProcess`, `ReadProcessMemory`, `WriteProcessMemory`).
5. **Strict Static Route Allow-List:** Only explicitly listed Studio/Overlay files in `ALLOWED_ROUTES` plus `/api/info` and `/events` can be requested from the local HTTP server.

## Anti-Cheat Compatibility & Windows UIPI

- **Standard & Elevated Games (Windows UIPI):** Windows User Interface Privilege Isolation (UIPI) blocks background Raw Input delivery from Administrator game processes (such as Genshin Impact, Honkai: Star Rail, Zenless Zone Zero, or Wuthering Waves) to standard-user windows. When streaming those titles via Browser Source, run `start-dawnstreamkit.bat` as Administrator only when needed, or switch to the zero-bridge **OBS Pack (`.zip`)** mode.
- **Strict Kernel Anti-Cheat Games:** Competitive titles with aggressive kernel drivers (such as Riot Vanguard) monitor background tools closely. While `dawnstreamkit_bridge.py` uses standard read-only `WM_INPUT`, we recommend closing the local Python bridge and using the native **`univrsal/input-overlay` OBS plugin + exported OBS Pack (`.zip`)** for maximum safety and peace of mind.

## Verifying File Integrity & Auditing Yourself

Every push and release runs `scripts/verify_repo.py` automatically in GitHub Actions:

```powershell
python scripts\verify_repo.py --require-node --run-self-test
```

When downloading a GitHub Release archive, verify its SHA-256 hash in PowerShell against the published `SHA256SUMS.txt` or inspect the public [VirusTotal scan report for `dawnstreamkit-v1.0.0.zip`](https://www.virustotal.com/gui/file/5ad399af25f201b1afb7ea8efee7e99b4eac035aed7d42cc7c08d2b2794b1095):

```powershell
Get-FileHash .\dawnstreamkit-v1.0.0.zip -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
```

## Reporting a Security Issue

If you discover a vulnerability or unexpected behavior in DAWNSTREAMKIT, please open a private **Security Advisory** via the repository's **Security -> Advisories -> Report a vulnerability** tab (or contact maintainer **Dawnistrator**) instead of posting exploit details in public issues.
