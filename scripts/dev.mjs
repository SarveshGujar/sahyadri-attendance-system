import { spawn } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

const BACKEND_HOST = '127.0.0.1';
const BACKEND_PORT = 8000;

function isPortOpen(host, port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(800);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function waitForBackendHealth(timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve) => {
    const check = () => {
      const req = http.get(
        `http://${BACKEND_HOST}:${BACKEND_PORT}/api/health`,
        (res) => {
          res.resume();
          if (res.statusCode === 200) {
            resolve(true);
          } else if (Date.now() < deadline) {
            setTimeout(check, 250);
          } else {
            resolve(false);
          }
        }
      );
      req.on('error', () => {
        if (Date.now() < deadline) {
          setTimeout(check, 250);
        } else {
          resolve(false);
        }
      });
      req.setTimeout(800, () => req.destroy());
    };
    check();
  });
}

let backendProc = null;
let viteProc = null;
let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  if (backendProc && !backendProc.killed) {
    backendProc.kill();
  }
  if (viteProc && !viteProc.killed) {
    viteProc.kill();
  }
  process.exit(exitCode);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

async function main() {
  const alreadyRunning = await isPortOpen(BACKEND_HOST, BACKEND_PORT);

  if (!alreadyRunning) {
    console.log('[dev] Starting FastAPI + SQLite backend on http://127.0.0.1:8000 ...');
    backendProc = spawn(
      'python',
      ['-m', 'uvicorn', 'main:app', '--host', BACKEND_HOST, '--port', String(BACKEND_PORT)],
      { cwd: backendDir, stdio: 'inherit' }
    );
    backendProc.on('error', (err) => {
      console.error('[dev] Failed to start Python backend:', err.message);
    });

    const healthy = await waitForBackendHealth(10000);
    if (healthy) {
      console.log('[dev] SQLite backend is connected and ready.');
    } else {
      console.warn('[dev] Backend did not respond to /api/health within 10s; starting Vite anyway.');
    }
  } else {
    console.log('[dev] FastAPI backend already running on http://127.0.0.1:8000.');
  }

  viteProc = spawn(process.execPath, [viteBin, ...process.argv.slice(2)], {
    cwd: rootDir,
    stdio: 'inherit',
  });

  viteProc.on('exit', (code) => {
    shutdown(code ?? 0);
  });
}

main();
