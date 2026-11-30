#!/usr/bin/env python3
"""Local read-only Windows Raw Input bridge for DAWNSTREAMKIT Studio & Browser Source."""

from __future__ import annotations

import argparse
import ctypes
from ctypes import wintypes
import json
import os
from pathlib import Path
import queue
import socket
import sys
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PORT = 16899

PRESET_METADATA = [
    {"filename": "dawnstreamkit-full100.json", "alias": "full100", "label": "Full-Size 100% (104 Keys)", "width": 1150, "height": 328, "flags": 0},
    {"filename": "dawnstreamkit-tkl-mouse.json", "alias": "tkl-mouse", "label": "TKL 80% + Mouse", "width": 1138, "height": 328, "flags": 8},
    {"filename": "dawnstreamkit-wasd-mouse.json", "alias": "full", "label": "Gaming WASD + Mouse + Dot", "width": 628, "height": 294, "flags": 8},
    {"filename": "dawnstreamkit-wasd-mouse-nomove.json", "alias": "nomove", "label": "Gaming WASD + Mouse (Clean Palm)", "width": 628, "height": 294, "flags": 0},
    {"filename": "dawnstreamkit-wasd-compact-mouse.json", "alias": "compact", "label": "Compact WASD + Mouse", "width": 556, "height": 294, "flags": 8},
    {"filename": "dawnstreamkit-wasd-only.json", "alias": "wasd", "label": "Gaming WASD Only", "width": 424, "height": 294, "flags": 0},
    {"filename": "dawnstreamkit-mouse-only.json", "alias": "mouse", "label": "Mouse + Dot Only", "width": 208, "height": 294, "flags": 8},
]

ALLOWED_ROUTES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/overlay.html": ("overlay.html", "text/html; charset=utf-8"),
    "/favicon.svg": ("favicon.svg", "image/svg+xml; charset=utf-8"),
    "/css/studio.css": ("css/studio.css", "text/css; charset=utf-8"),
    "/js/dawnstreamkit-engine.js": ("js/dawnstreamkit-engine.js", "application/javascript; charset=utf-8"),
    "/js/profile-store.js": ("js/profile-store.js", "application/javascript; charset=utf-8"),
    "/js/zip-builder.js": ("js/zip-builder.js", "application/javascript; charset=utf-8"),
    "/js/studio.js": ("js/studio.js", "application/javascript; charset=utf-8"),
}

# Windows Raw Input constants (winuser.h)
WM_DESTROY = 0x0002
WM_CLOSE = 0x0010
WM_INPUT = 0x00FF
HWND_MESSAGE = ctypes.c_void_p(-3)

RIM_TYPEMOUSE = 0
RIM_TYPEKEYBOARD = 1
RID_INPUT = 0x10000003
RIDEV_INPUTSINK = 0x00000100
RIDEV_REMOVE = 0x00000001

HID_USAGE_PAGE_GENERIC = 0x01
HID_USAGE_GENERIC_MOUSE = 0x02
HID_USAGE_GENERIC_KEYBOARD = 0x06

RI_KEY_BREAK = 0x0001
RI_KEY_E0 = 0x0002
RI_KEY_E1 = 0x0004
VK_PAUSE = 0x13

# E0 arrow scan codes map to 0xE0xx in libuiohook; other E0 keys map to 0x0Exx
ARROW_MAKE_CODES = {0x48, 0x4B, 0x4D, 0x50}

MOUSE_MOVE_ABSOLUTE = 0x0001
RI_MOUSE_LEFT_BUTTON_DOWN = 0x0001
RI_MOUSE_LEFT_BUTTON_UP = 0x0002
RI_MOUSE_RIGHT_BUTTON_DOWN = 0x0004
RI_MOUSE_RIGHT_BUTTON_UP = 0x0008
RI_MOUSE_MIDDLE_BUTTON_DOWN = 0x0010
RI_MOUSE_MIDDLE_BUTTON_UP = 0x0020
RI_MOUSE_BUTTON_4_DOWN = 0x0040
RI_MOUSE_BUTTON_4_UP = 0x0080
RI_MOUSE_BUTTON_5_DOWN = 0x0100
RI_MOUSE_BUTTON_5_UP = 0x0200
RI_MOUSE_WHEEL = 0x0400

WNDPROC = ctypes.WINFUNCTYPE(
    ctypes.c_int64,
    ctypes.c_void_p,
    wintypes.UINT,
    ctypes.c_uint64,
    ctypes.c_int64,
)


class WNDCLASSEXW(ctypes.Structure):
    _fields_ = [
        ("cbSize", wintypes.UINT),
        ("style", wintypes.UINT),
        ("lpfnWndProc", WNDPROC),
        ("cbClsExtra", ctypes.c_int),
        ("cbWndExtra", ctypes.c_int),
        ("hInstance", ctypes.c_void_p),
        ("hIcon", ctypes.c_void_p),
        ("hCursor", ctypes.c_void_p),
        ("hbrBackground", ctypes.c_void_p),
        ("lpszMenuName", wintypes.LPCWSTR),
        ("lpszClassName", wintypes.LPCWSTR),
        ("hIconSm", ctypes.c_void_p),
    ]


class RAWINPUTDEVICE(ctypes.Structure):
    _fields_ = [
        ("usUsagePage", wintypes.USHORT),
        ("usUsage", wintypes.USHORT),
        ("dwFlags", wintypes.DWORD),
        ("hwndTarget", ctypes.c_void_p),
    ]


class RAWINPUTHEADER(ctypes.Structure):
    _fields_ = [
        ("dwType", wintypes.DWORD),
        ("dwSize", wintypes.DWORD),
        ("hDevice", ctypes.c_void_p),
        ("wParam", ctypes.c_uint64),
    ]


class RAWMOUSE(ctypes.Structure):
    _fields_ = [
        ("usFlags", wintypes.USHORT),
        ("_pad", wintypes.USHORT),
        ("usButtonFlags", wintypes.USHORT),
        ("usButtonData", ctypes.c_short),
        ("ulRawButtons", wintypes.ULONG),
        ("lLastX", wintypes.LONG),
        ("lLastY", wintypes.LONG),
        ("ulExtraInformation", wintypes.ULONG),
    ]


class RAWKEYBOARD(ctypes.Structure):
    _fields_ = [
        ("MakeCode", wintypes.USHORT),
        ("Flags", wintypes.USHORT),
        ("Reserved", wintypes.USHORT),
        ("VKey", wintypes.USHORT),
        ("Message", wintypes.UINT),
        ("ExtraInformation", wintypes.ULONG),
    ]


class _RAWINPUT_DATA(ctypes.Union):
    _fields_ = [
        ("mouse", RAWMOUSE),
        ("keyboard", RAWKEYBOARD),
    ]


class RAWINPUT(ctypes.Structure):
    _fields_ = [
        ("header", RAWINPUTHEADER),
        ("data", _RAWINPUT_DATA),
    ]


def _setup_win32_apis() -> tuple[Any, Any]:
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)

    kernel32.GetModuleHandleW.argtypes = [wintypes.LPCWSTR]
    kernel32.GetModuleHandleW.restype = ctypes.c_void_p

    user32.DefWindowProcW.argtypes = [
        ctypes.c_void_p,
        wintypes.UINT,
        ctypes.c_uint64,
        ctypes.c_int64,
    ]
    user32.DefWindowProcW.restype = ctypes.c_int64

    user32.RegisterClassExW.argtypes = [ctypes.POINTER(WNDCLASSEXW)]
    user32.RegisterClassExW.restype = wintypes.ATOM

    user32.UnregisterClassW.argtypes = [wintypes.LPCWSTR, ctypes.c_void_p]
    user32.UnregisterClassW.restype = wintypes.BOOL

    user32.CreateWindowExW.argtypes = [
        wintypes.DWORD,
        wintypes.LPCWSTR,
        wintypes.LPCWSTR,
        wintypes.DWORD,
        ctypes.c_int,
        ctypes.c_int,
        ctypes.c_int,
        ctypes.c_int,
        ctypes.c_void_p,
        ctypes.c_void_p,
        ctypes.c_void_p,
        ctypes.c_void_p,
    ]
    user32.CreateWindowExW.restype = ctypes.c_void_p

    user32.DestroyWindow.argtypes = [ctypes.c_void_p]
    user32.DestroyWindow.restype = wintypes.BOOL

    user32.RegisterRawInputDevices.argtypes = [
        ctypes.POINTER(RAWINPUTDEVICE),
        wintypes.UINT,
        wintypes.UINT,
    ]
    user32.RegisterRawInputDevices.restype = wintypes.BOOL

    user32.GetRawInputData.argtypes = [
        ctypes.c_void_p,
        wintypes.UINT,
        ctypes.c_void_p,
        ctypes.POINTER(wintypes.UINT),
        wintypes.UINT,
    ]
    user32.GetRawInputData.restype = wintypes.UINT

    user32.GetMessageW.argtypes = [
        ctypes.POINTER(wintypes.MSG),
        ctypes.c_void_p,
        wintypes.UINT,
        wintypes.UINT,
    ]
    user32.GetMessageW.restype = wintypes.BOOL

    user32.TranslateMessage.argtypes = [ctypes.POINTER(wintypes.MSG)]
    user32.TranslateMessage.restype = wintypes.BOOL

    user32.DispatchMessageW.argtypes = [ctypes.POINTER(wintypes.MSG)]
    user32.DispatchMessageW.restype = ctypes.c_int64

    user32.PostMessageW.argtypes = [
        ctypes.c_void_p,
        wintypes.UINT,
        ctypes.c_uint64,
        ctypes.c_int64,
    ]
    user32.PostMessageW.restype = wintypes.BOOL

    user32.PostQuitMessage.argtypes = [ctypes.c_int]
    user32.PostQuitMessage.restype = None

    return user32, kernel32


def is_admin() -> bool:
    try:
        return bool(ctypes.windll.shell32.IsUserAnAdmin())
    except Exception:
        return False


def map_raw_keyboard_code(make_code: int, flags: int, vkey: int) -> tuple[int, bool] | None:
    """Map RAWKEYBOARD MakeCode + Flags to libuiohook/input-overlay scan code."""
    if make_code == 0 or vkey == 0xFF:
        return None
    is_up = bool(flags & RI_KEY_BREAK)

    if vkey == VK_PAUSE:
        if make_code == 0x1D:
            return None
        return 0x0E45, (not is_up)

    if flags & RI_KEY_E1:
        return None

    if flags & RI_KEY_E0:
        if make_code in ARROW_MAKE_CODES:
            return (0xE000 | make_code), (not is_up)
        return (0x0E00 | make_code), (not is_up)

    return make_code, (not is_up)


class InputStateHub:
    """Thread-safe input state container broadcasting updates over SSE."""

    MOVE_FLUSH_INTERVAL = 1.0 / 120.0

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._keys: set[int] = set()
        self._mouse: set[int] = set()
        self._wheel_dir: str | None = None
        self._wheel_seq: int = 0
        self._seq: int = 0
        self._pending_dx: int = 0
        self._pending_dy: int = 0
        self._last_move_push: float = 0.0
        self._flush_timer: threading.Timer | None = None
        self._clients: list[queue.Queue[str]] = []

    def add_client(self) -> tuple[queue.Queue[str], str]:
        q: queue.Queue[str] = queue.Queue(maxsize=256)
        with self._lock:
            self._clients.append(q)
            snapshot = self._build_payload_locked(dx=0, dy=0)
        return q, snapshot

    def remove_client(self, q: queue.Queue[str]) -> None:
        with self._lock:
            try:
                self._clients.remove(q)
            except ValueError:
                pass

    def _build_payload_locked(self, dx: int, dy: int) -> str:
        self._seq += 1
        return json.dumps(
            {
                "seq": self._seq,
                "keys": sorted(self._keys),
                "mouse": sorted(self._mouse),
                "wheel": self._wheel_dir,
                "wheel_seq": self._wheel_seq,
                "dx": dx,
                "dy": dy,
            },
            separators=(",", ":"),
        )

    def _broadcast_locked(self, payload: str) -> None:
        dead: list[queue.Queue[str]] = []
        for q in self._clients:
            if q.full():
                try:
                    q.get_nowait()
                except queue.Empty:
                    pass
            try:
                q.put_nowait(payload)
            except Exception:
                dead.append(q)
        for q in dead:
            try:
                self._clients.remove(q)
            except ValueError:
                pass

    def _schedule_move_flush_locked(self) -> None:
        if self._flush_timer is not None:
            return
        timer = threading.Timer(self.MOVE_FLUSH_INTERVAL, self._flush_timer_cb)
        timer.daemon = True
        self._flush_timer = timer
        timer.start()

    def _flush_timer_cb(self) -> None:
        with self._lock:
            self._flush_timer = None
            if self._pending_dx == 0 and self._pending_dy == 0:
                return
            dx, dy = self._pending_dx, self._pending_dy
            self._pending_dx = 0
            self._pending_dy = 0
            self._last_move_push = time.monotonic()
            self._broadcast_locked(self._build_payload_locked(dx=dx, dy=dy))

    def _flush_immediately_locked(self) -> None:
        if self._flush_timer is not None:
            self._flush_timer.cancel()
            self._flush_timer = None
        dx, dy = self._pending_dx, self._pending_dy
        self._pending_dx = 0
        self._pending_dy = 0
        self._last_move_push = time.monotonic()
        self._broadcast_locked(self._build_payload_locked(dx=dx, dy=dy))

    def handle_keyboard(self, kb: RAWKEYBOARD) -> bool:
        mapped = map_raw_keyboard_code(kb.MakeCode, kb.Flags, kb.VKey)
        if mapped is None:
            return False
        code, pressed = mapped
        with self._lock:
            before = code in self._keys
            if pressed:
                self._keys.add(code)
            else:
                self._keys.discard(code)
            if before == pressed:
                return False
            self._flush_immediately_locked()
            return True

    def handle_mouse(self, m: RAWMOUSE) -> bool:
        flags = m.usButtonFlags
        changed = False
        button_pairs = (
            (RI_MOUSE_LEFT_BUTTON_DOWN, RI_MOUSE_LEFT_BUTTON_UP, 1),
            (RI_MOUSE_RIGHT_BUTTON_DOWN, RI_MOUSE_RIGHT_BUTTON_UP, 2),
            (RI_MOUSE_MIDDLE_BUTTON_DOWN, RI_MOUSE_MIDDLE_BUTTON_UP, 3),
            (RI_MOUSE_BUTTON_4_DOWN, RI_MOUSE_BUTTON_4_UP, 4),
            (RI_MOUSE_BUTTON_5_DOWN, RI_MOUSE_BUTTON_5_UP, 5),
        )

        with self._lock:
            for down_flag, up_flag, btn_id in button_pairs:
                if flags & down_flag and btn_id not in self._mouse:
                    self._mouse.add(btn_id)
                    changed = True
                if flags & up_flag and btn_id in self._mouse:
                    self._mouse.discard(btn_id)
                    changed = True

            if flags & RI_MOUSE_WHEEL:
                delta_w = int(m.usButtonData)
                if delta_w > 0:
                    self._wheel_dir = "up"
                    self._wheel_seq += 1
                    changed = True
                elif delta_w < 0:
                    self._wheel_dir = "down"
                    self._wheel_seq += 1
                    changed = True

            is_rel = not bool(m.usFlags & MOUSE_MOVE_ABSOLUTE)
            has_move = is_rel and (m.lLastX != 0 or m.lLastY != 0)
            if has_move:
                self._pending_dx += int(m.lLastX)
                self._pending_dy += int(m.lLastY)

            if changed:
                self._flush_immediately_locked()
                return True

            if has_move:
                now = time.monotonic()
                if now - self._last_move_push >= self.MOVE_FLUSH_INTERVAL:
                    self._flush_immediately_locked()
                else:
                    self._schedule_move_flush_locked()
                return True

            return False

    def snapshot(self) -> dict[str, Any]:
        with self._lock:
            return {
                "seq": self._seq,
                "keys": sorted(self._keys),
                "mouse": sorted(self._mouse),
                "wheel": self._wheel_dir,
                "wheel_seq": self._wheel_seq,
                "pending_dx": self._pending_dx,
                "pending_dy": self._pending_dy,
            }


class RawInputListener:
    """Dedicated thread reading Windows WM_INPUT messages (read-only)."""

    def __init__(self, hub: InputStateHub) -> None:
        self._hub = hub
        self._user32, self._kernel32 = _setup_win32_apis()
        self._hwnd: ctypes.c_void_p | None = None
        self._thread: threading.Thread | None = None
        self._ready = threading.Event()
        self._error: Exception | None = None
        self._class_name = f"DawnStreamKitRawInputSink_{os.getpid()}_{id(self)}"
        self._hinstance = self._kernel32.GetModuleHandleW(None)
        self._wndproc_ref: Any = None
        self._raw_buf = ctypes.create_string_buffer(256)

    def start(self, timeout: float = 5.0) -> None:
        self._thread = threading.Thread(target=self._run_loop, name="DawnStreamKitRawInput", daemon=True)
        self._thread.start()
        if not self._ready.wait(timeout=timeout):
            raise TimeoutError("Timed out waiting for RawInput listener.")
        if self._error is not None:
            raise self._error

    def stop(self, timeout: float = 3.0) -> None:
        hwnd = self._hwnd
        if hwnd:
            self._user32.PostMessageW(hwnd, WM_CLOSE, 0, 0)
        if self._thread and self._thread.is_alive():
            self._thread.join(timeout=timeout)

    def _wnd_proc(self, hwnd: Any, msg: int, wparam: int, lparam: int) -> int:
        if msg == WM_INPUT:
            self._read_wm_input(lparam)
            return self._user32.DefWindowProcW(hwnd, msg, wparam, lparam)
        if msg == WM_CLOSE:
            self._unregister_devices()
            self._user32.DestroyWindow(hwnd)
            return 0
        if msg == WM_DESTROY:
            self._user32.PostQuitMessage(0)
            return 0
        return self._user32.DefWindowProcW(hwnd, msg, wparam, lparam)

    def _read_wm_input(self, lparam: int) -> None:
        hraw = ctypes.c_void_p(lparam)
        size = wintypes.UINT(0)
        hdr_size = ctypes.sizeof(RAWINPUTHEADER)
        res = self._user32.GetRawInputData(hraw, RID_INPUT, None, ctypes.byref(size), hdr_size)
        if res == 0xFFFFFFFF or size.value == 0:
            return
        if size.value > len(self._raw_buf):
            self._raw_buf = ctypes.create_string_buffer(size.value)
        copied = self._user32.GetRawInputData(
            hraw, RID_INPUT, self._raw_buf, ctypes.byref(size), hdr_size
        )
        if copied == 0xFFFFFFFF or copied < hdr_size:
            return

        raw = RAWINPUT.from_buffer(self._raw_buf)
        if raw.header.dwType == RIM_TYPEKEYBOARD:
            self._hub.handle_keyboard(raw.data.keyboard)
        elif raw.header.dwType == RIM_TYPEMOUSE:
            self._hub.handle_mouse(raw.data.mouse)

    def _register_devices(self, hwnd: ctypes.c_void_p) -> None:
        devices = (RAWINPUTDEVICE * 2)(
            RAWINPUTDEVICE(
                usUsagePage=HID_USAGE_PAGE_GENERIC,
                usUsage=HID_USAGE_GENERIC_MOUSE,
                dwFlags=RIDEV_INPUTSINK,
                hwndTarget=hwnd,
            ),
            RAWINPUTDEVICE(
                usUsagePage=HID_USAGE_PAGE_GENERIC,
                usUsage=HID_USAGE_GENERIC_KEYBOARD,
                dwFlags=RIDEV_INPUTSINK,
                hwndTarget=hwnd,
            ),
        )
        ok = self._user32.RegisterRawInputDevices(devices, 2, ctypes.sizeof(RAWINPUTDEVICE))
        if not ok:
            raise ctypes.WinError(ctypes.get_last_error())

    def _unregister_devices(self) -> None:
        devices = (RAWINPUTDEVICE * 2)(
            RAWINPUTDEVICE(
                usUsagePage=HID_USAGE_PAGE_GENERIC,
                usUsage=HID_USAGE_GENERIC_MOUSE,
                dwFlags=RIDEV_REMOVE,
                hwndTarget=None,
            ),
            RAWINPUTDEVICE(
                usUsagePage=HID_USAGE_PAGE_GENERIC,
                usUsage=HID_USAGE_GENERIC_KEYBOARD,
                dwFlags=RIDEV_REMOVE,
                hwndTarget=None,
            ),
        )
        self._user32.RegisterRawInputDevices(devices, 2, ctypes.sizeof(RAWINPUTDEVICE))

    def _run_loop(self) -> None:
        registered_class = False
        try:
            self._wndproc_ref = WNDPROC(self._wnd_proc)
            wc = WNDCLASSEXW()
            wc.cbSize = ctypes.sizeof(WNDCLASSEXW)
            wc.lpfnWndProc = self._wndproc_ref
            wc.hInstance = self._hinstance
            wc.lpszClassName = self._class_name

            atom = self._user32.RegisterClassExW(ctypes.byref(wc))
            if not atom:
                raise ctypes.WinError(ctypes.get_last_error())
            registered_class = True

            hwnd = self._user32.CreateWindowExW(
                0,
                self._class_name,
                self._class_name,
                0,
                0,
                0,
                0,
                0,
                HWND_MESSAGE,
                None,
                self._hinstance,
                None,
            )
            if not hwnd:
                raise ctypes.WinError(ctypes.get_last_error())
            self._hwnd = hwnd
            self._register_devices(hwnd)
        except Exception as exc:
            self._error = exc
            self._ready.set()
            if registered_class:
                self._user32.UnregisterClassW(self._class_name, self._hinstance)
            return

        self._ready.set()

        msg = wintypes.MSG()
        while True:
            ret = self._user32.GetMessageW(ctypes.byref(msg), None, 0, 0)
            if ret <= 0:
                break
            self._user32.TranslateMessage(ctypes.byref(msg))
            self._user32.DispatchMessageW(ctypes.byref(msg))

        self._hwnd = None
        if registered_class:
            self._user32.UnregisterClassW(self._class_name, self._hinstance)


class DawnStreamKitHTTPServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False

    def __init__(self, server_address: tuple[str, int], hub: InputStateHub, port: int) -> None:
        self.hub = hub
        self.port = port
        self.admin = is_admin()
        super().__init__(server_address, DawnStreamKitHandler)

    def server_bind(self) -> None:
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()

    def handle_error(self, request: Any, client_address: Any) -> None:
        _, exc, _ = sys.exc_info()
        if isinstance(exc, (ConnectionResetError, ConnectionAbortedError, BrokenPipeError)):
            return
        super().handle_error(request, client_address)


class DawnStreamKitHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        return

    def _send_bytes(self, status: HTTPStatus, content_type: str, body: bytes) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        req_path = urlparse(self.path).path

        if req_path == "/api/info":
            srv: DawnStreamKitHTTPServer = self.server  # type: ignore[assignment]
            info = {
                "capture_mode": "windows_raw_input_readonly",
                "host": "127.0.0.1",
                "port": srv.port,
                "is_admin": srv.admin,
                "presets": PRESET_METADATA,
            }
            self._send_bytes(
                HTTPStatus.OK,
                "application/json; charset=utf-8",
                json.dumps(info, indent=2).encode("utf-8"),
            )
            return

        if req_path == "/events":
            self._serve_sse()
            return

        route = ALLOWED_ROUTES.get(req_path)
        if route:
            rel_path, content_type = route
            target = ROOT / rel_path
            if target.exists():
                self._send_bytes(HTTPStatus.OK, content_type, target.read_bytes())
                return

        self._send_bytes(HTTPStatus.NOT_FOUND, "text/plain; charset=utf-8", b"Not Found")

    def _serve_sse(self) -> None:
        srv: DawnStreamKitHTTPServer = self.server  # type: ignore[assignment]
        q, initial_payload = srv.hub.add_client()
        try:
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Connection", "keep-alive")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()

            self.wfile.write(f"data: {initial_payload}\n\n".encode("utf-8"))
            self.wfile.flush()

            while True:
                try:
                    payload = q.get(timeout=15.0)
                    chunk = f"data: {payload}\n\n".encode("utf-8")
                except queue.Empty:
                    chunk = b": keepalive\n\n"
                self.wfile.write(chunk)
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
            pass
        finally:
            srv.hub.remove_client(q)


def run_self_test() -> None:
    assert ctypes.sizeof(RAWINPUTHEADER) == 24
    assert ctypes.sizeof(RAWMOUSE) == 24
    assert ctypes.sizeof(RAWKEYBOARD) == 16
    assert ctypes.sizeof(RAWINPUT) == 48
    assert ctypes.sizeof(RAWINPUTDEVICE) == 16

    for rel_path, _ in ALLOWED_ROUTES.values():
        assert (ROOT / rel_path).exists(), f"Missing web asset: {rel_path}"

    hub = InputStateHub()
    listener = RawInputListener(hub)
    listener.start()
    listener.stop()

    # 85 non-E0 scan codes (Esc, 1..0, F1..F12, QWERTY/ASDF/ZXCV, Numpad, ScrLk)
    non_e0_codes = [*range(1, 84), 87, 88]
    assert len(non_e0_codes) == 85
    for code in non_e0_codes:
        assert hub.handle_keyboard(RAWKEYBOARD(MakeCode=code, Flags=0, VKey=0x41))
        assert code in hub.snapshot()["keys"]
        assert hub.handle_keyboard(RAWKEYBOARD(MakeCode=code, Flags=RI_KEY_BREAK, VKey=0x41))
        assert code not in hub.snapshot()["keys"]

    # 4 E0 arrow keys -> 0xE0xx
    arrow_pairs = [
        (0x48, 0xE048),
        (0x4B, 0xE04B),
        (0x4D, 0xE04D),
        (0x50, 0xE050),
    ]
    for make, expected in arrow_pairs:
        assert hub.handle_keyboard(RAWKEYBOARD(MakeCode=make, Flags=RI_KEY_E0, VKey=0x26))
        assert expected in hub.snapshot()["keys"]
        assert hub.handle_keyboard(RAWKEYBOARD(MakeCode=make, Flags=RI_KEY_E0 | RI_KEY_BREAK, VKey=0x26))
        assert expected not in hub.snapshot()["keys"]

    # 14 extended E0 keys -> 0x0Exx
    e0_makes = [0x37, 0x52, 0x53, 0x47, 0x4F, 0x49, 0x51, 0x35, 0x1C, 0x5B, 0x5C, 0x5D, 0x38, 0x1D]
    assert len(e0_makes) == 14
    for make in e0_makes:
        expected = 0x0E00 | make
        assert hub.handle_keyboard(RAWKEYBOARD(MakeCode=make, Flags=RI_KEY_E0, VKey=0x5B))
        assert expected in hub.snapshot()["keys"]
        assert hub.handle_keyboard(RAWKEYBOARD(MakeCode=make, Flags=RI_KEY_E0 | RI_KEY_BREAK, VKey=0x5B))
        assert expected not in hub.snapshot()["keys"]

    # Pause (VK_PAUSE = 0x13 with RI_KEY_E1): ignore 0x1D prefix, map 0x45 -> 0x0E45
    assert not hub.handle_keyboard(RAWKEYBOARD(MakeCode=0x1D, Flags=RI_KEY_E1, VKey=VK_PAUSE))
    assert hub.handle_keyboard(RAWKEYBOARD(MakeCode=0x45, Flags=RI_KEY_E1, VKey=VK_PAUSE))
    assert 0x0E45 in hub.snapshot()["keys"]
    assert hub.handle_keyboard(RAWKEYBOARD(MakeCode=0x45, Flags=RI_KEY_E1 | RI_KEY_BREAK, VKey=VK_PAUSE))
    assert 0x0E45 not in hub.snapshot()["keys"]

    # Total 85 + 4 + 14 + 1 = 104 ANSI keys verified
    for down_f, up_f, bid in [
        (RI_MOUSE_LEFT_BUTTON_DOWN, RI_MOUSE_LEFT_BUTTON_UP, 1),
        (RI_MOUSE_RIGHT_BUTTON_DOWN, RI_MOUSE_RIGHT_BUTTON_UP, 2),
        (RI_MOUSE_MIDDLE_BUTTON_DOWN, RI_MOUSE_MIDDLE_BUTTON_UP, 3),
        (RI_MOUSE_BUTTON_4_DOWN, RI_MOUSE_BUTTON_4_UP, 4),
        (RI_MOUSE_BUTTON_5_DOWN, RI_MOUSE_BUTTON_5_UP, 5),
    ]:
        assert hub.handle_mouse(RAWMOUSE(usFlags=0, usButtonFlags=down_f, usButtonData=0))
        assert bid in hub.snapshot()["mouse"]
        assert hub.handle_mouse(RAWMOUSE(usFlags=0, usButtonFlags=up_f, usButtonData=0))
        assert bid not in hub.snapshot()["mouse"]

    hub.handle_mouse(RAWMOUSE(usFlags=0, usButtonFlags=RI_MOUSE_WHEEL, usButtonData=120))
    assert hub.snapshot()["wheel"] == "up"
    hub.handle_mouse(RAWMOUSE(usFlags=0, usButtonFlags=RI_MOUSE_WHEEL, usButtonData=-120))
    assert hub.snapshot()["wheel"] == "down"

    q, _ = hub.add_client()
    hub.handle_mouse(RAWMOUSE(usFlags=0, usButtonFlags=0, usButtonData=0, lLastX=18, lLastY=-11))
    time.sleep(0.03)
    drained = []
    while not q.empty():
        drained.append(json.loads(q.get_nowait()))
    assert any(item["dx"] == 18 and item["dy"] == -11 for item in drained)
    hub.remove_client(q)

    s1 = DawnStreamKitHTTPServer(("127.0.0.1", 0), hub, 0)
    try:
        bound_port = s1.server_address[1]
        second_failed = False
        try:
            s2 = DawnStreamKitHTTPServer(("127.0.0.1", bound_port), hub, bound_port)
            s2.server_close()
        except OSError:
            second_failed = True
        assert second_failed, f"Expected exclusive bind failure on port {bound_port}"
    finally:
        s1.server_close()

    print("SELF_TEST_OK=True")


def print_banner(server: DawnStreamKitHTTPServer) -> None:
    priv = "Administrator (Elevated)" if server.admin else "Standard User"
    base = f"http://127.0.0.1:{server.port}"
    print("=" * 68)
    print("  DAWNSTREAMKIT Studio & Streamlabs Bridge (Read-Only Windows Raw Input)")
    print("=" * 68)
    print(f"  Privilege     : {priv}")
    print(f"  Studio UI     : {base}/")
    print(f"  Browser Source: {base}/overlay.html?layout=dawnstreamkit-full100.json")
    print("-" * 68)
    if not server.admin:
        print("  Note: Run start-dawnstreamkit.bat as Administrator for elevated games.")
    print("  Press Ctrl+C to stop cleanly.")
    print("=" * 68, flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Local read-only Windows Raw Input bridge for DAWNSTREAMKIT Studio."
    )
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help="Local 127.0.0.1 port (default: 16899)")
    parser.add_argument("--self-test", action="store_true", help="Run internal validation and exit")
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return

    hub = InputStateHub()
    listener = RawInputListener(hub)
    listener.start()

    try:
        try:
            server = DawnStreamKitHTTPServer(("127.0.0.1", args.port), hub, args.port)
        except OSError as exc:
            raise RuntimeError(
                f"Port {args.port} is already in use by another process. "
                f"Close the other bridge window or pass --port <port>. ({exc})"
            ) from exc

        print_banner(server)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nStopping DAWNSTREAMKIT Bridge...")
        finally:
            server.shutdown()
            server.server_close()
    finally:
        listener.stop()


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
