import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { BackgroundState } from './types.js';

const PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
const DSH_PROCESS_NAMES = new Set(['deepseek harness', 'deepseek-harness']);

export function isDshProcessName(nameOrPath: string): boolean {
  const trimmed = nameOrPath.trim();
  if (!trimmed) return false;
  const base = path.win32.basename(trimmed).replace(/\.exe$/i, '').trim().toLowerCase();
  return DSH_PROCESS_NAMES.has(base);
}

interface Win32ForegroundBindings {
  getForegroundWindow: () => unknown;
  getWindowThreadProcessId: (hwnd: unknown, pidOut: number[]) => number;
  openProcess: (access: number, inherit: boolean, pid: number) => unknown;
  queryFullProcessImageNameW: (
    handle: unknown,
    flags: number,
    buf: Uint16Array,
    size: number[],
  ) => boolean;
  closeHandle: (handle: unknown) => boolean;
}

let cachedWin32Bindings: Win32ForegroundBindings | null | undefined;

function candidateKoffiPaths(): string[] {
  const candidates: string[] = ['koffi'];
  const seen = new Set<string>(candidates);
  const add = (candidate: string) => {
    const resolved = path.resolve(candidate);
    if (!seen.has(resolved) && fs.existsSync(resolved)) {
      seen.add(resolved);
      candidates.push(resolved);
    }
  };

  const entry = typeof process.argv[1] === 'string' ? process.argv[1] : '';
  if (entry) {
    const asarMatch = entry.match(/^(.*?resources[\\/])app\.asar(?:[\\/]|$)/i);
    if (asarMatch) {
      add(path.join(asarMatch[1], 'app.asar.unpacked', 'dsh', 'node_modules', 'koffi'));
    }
  }

  const execDir = path.dirname(process.execPath);
  add(path.join(execDir, 'resources', 'app.asar.unpacked', 'dsh', 'node_modules', 'koffi'));
  add(path.join(execDir, '..', 'resources', 'app.asar.unpacked', 'dsh', 'node_modules', 'koffi'));

  return candidates;
}

function loadWin32Bindings(): Win32ForegroundBindings | null {
  if (cachedWin32Bindings !== undefined) return cachedWin32Bindings;
  try {
    const req = createRequire(import.meta.url);
    let koffi: any = null;
    for (const candidate of candidateKoffiPaths()) {
      try {
        koffi = req(candidate);
        if (koffi && typeof koffi.load === 'function') break;
      } catch {
        koffi = null;
      }
    }
    if (!koffi || typeof koffi.load !== 'function') {
      cachedWin32Bindings = null;
      return null;
    }

    const user32 = koffi.load('user32.dll');
    const kernel32 = koffi.load('kernel32.dll');
    cachedWin32Bindings = {
      getForegroundWindow: user32.func('void* __stdcall GetForegroundWindow()'),
      getWindowThreadProcessId: user32.func(
        'uint32 __stdcall GetWindowThreadProcessId(void* hWnd, _Out_ uint32* lpdwProcessId)',
      ),
      openProcess: kernel32.func(
        'void* __stdcall OpenProcess(uint32 dwDesiredAccess, bool bInheritHandle, uint32 dwProcessId)',
      ),
      queryFullProcessImageNameW: kernel32.func(
        'bool __stdcall QueryFullProcessImageNameW(void* hProcess, uint32 dwFlags, _Out_ uint16* lpExeName, _Inout_ uint32* lpdwSize)',
      ),
      closeHandle: kernel32.func('bool __stdcall CloseHandle(void* hObject)'),
    };
    return cachedWin32Bindings;
  } catch {
    cachedWin32Bindings = null;
    return null;
  }
}

function isNullHandle(handle: unknown): boolean {
  return handle === null || handle === undefined || handle === 0 || handle === 0n;
}

export function probeWin32BackgroundState(): BackgroundState {
  const bindings = loadWin32Bindings();
  if (!bindings) return 'unknown';
  try {
    const hwnd = bindings.getForegroundWindow();
    if (isNullHandle(hwnd)) return 'background';

    const pidOut = [0];
    bindings.getWindowThreadProcessId(hwnd, pidOut);
    const pid = pidOut[0] ?? 0;
    if (pid <= 0) return 'background';

    const procHandle = bindings.openProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid);
    if (isNullHandle(procHandle)) return 'unknown';
    try {
      const buf = new Uint16Array(512);
      const size = [buf.length];
      if (!bindings.queryFullProcessImageNameW(procHandle, 0, buf, size)) {
        return 'unknown';
      }
      const exePath = Buffer.from(buf.buffer, 0, size[0] * 2).toString('utf16le');
      return isDshProcessName(exePath) ? 'foreground' : 'background';
    } finally {
      bindings.closeHandle(procHandle);
    }
  } catch {
    return 'unknown';
  }
}

function probeLinuxBackgroundState(): Promise<BackgroundState> {
  return new Promise((resolve) => {
    execFile(
      'xdotool',
      ['getactivewindow', 'getwindowpid'],
      { timeout: 1500, windowsHide: true },
      (error, stdout) => {
        if (error) {
          resolve('unknown');
          return;
        }
        const pid = Number.parseInt(String(stdout).trim(), 10);
        if (!Number.isFinite(pid) || pid <= 0) {
          resolve('background');
          return;
        }
        try {
          const comm = fs.readFileSync(`/proc/${pid}/comm`, 'utf8').trim();
          resolve(isDshProcessName(comm) ? 'foreground' : 'background');
        } catch {
          resolve('unknown');
        }
      },
    );
  });
}

/**
 * Fast, best-effort OS probe for whether DeepSeek Harness is currently in the background.
 * Returns `'unknown'` when the fast probe is unavailable, allowing platform notification
 * scripts (`win32` PowerShell / `darwin` osascript) to enforce the foreground guard inline.
 */
export async function probeAppBackgroundState(
  platform: NodeJS.Platform = process.platform,
): Promise<BackgroundState> {
  if (platform === 'win32') return probeWin32BackgroundState();
  if (platform === 'linux') return probeLinuxBackgroundState();
  return 'unknown';
}
