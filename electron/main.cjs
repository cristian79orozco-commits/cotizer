const { app, BrowserWindow, ipcMain, shell, safeStorage } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

let mainWindow = null;
let bridgeInstance = null;
let bridgeConfig = {
  isElectron: true,
  bridgeUrl: 'http://127.0.0.1:8080',
  bridgeKey: 'mechflow_evo_2026',
};

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

ipcMain.on('mechflow:bridge-config-sync', (event) => {
  event.returnValue = bridgeConfig;
});

ipcMain.on('mechflow:encrypt-secret', (event, plainText) => {
  try {
    const raw = String(plainText || '');
    if (!raw || raw.startsWith('enc:') || !safeStorage.isEncryptionAvailable()) {
      event.returnValue = raw;
      return;
    }
    const buf = safeStorage.encryptString(raw);
    event.returnValue = `enc:${buf.toString('base64')}`;
  } catch {
    event.returnValue = String(plainText || '');
  }
});

ipcMain.on('mechflow:decrypt-secret', (event, cipherText) => {
  try {
    const raw = String(cipherText || '');
    if (!raw.startsWith('enc:') || !safeStorage.isEncryptionAvailable()) {
      event.returnValue = raw;
      return;
    }
    const buf = Buffer.from(raw.slice(4), 'base64');
    event.returnValue = safeStorage.decryptString(buf);
  } catch {
    event.returnValue = '';
  }
});

ipcMain.handle('mechflow:generate-pdf', async (_event, htmlDocument) => {
  const printWin = new BrowserWindow({
    show: false,
    width: 900,
    height: 1200,
    webPreferences: {
      sandbox: true,
    },
  });
  try {
    const encoded = `data:text/html;charset=utf-8,${encodeURIComponent(String(htmlDocument || ''))}`;
    await printWin.loadURL(encoded);
    const pdfBuffer = await printWin.webContents.printToPDF({
      printBackground: true,
      pageSize: 'Letter',
      margins: { top: 0.35, bottom: 0.35, left: 0.35, right: 0.35 },
    });
    const base64 = Buffer.from(pdfBuffer).toString('base64');
    return { base64, dataUrl: `data:application/pdf;base64,${base64}` };
  } finally {
    if (!printWin.isDestroyed()) printWin.close();
  }
});

async function bootBridge() {
  const fs = require('fs');
  const dataDir = path.join(app.getPath('userData'), 'whatsapp-data');
  const logFile = path.join(app.getPath('userData'), 'bridge.log');
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    const serverPath = path.join(__dirname, '..', 'whatsapp-bridge', 'server.mjs');
    const mod = await import(pathToFileURL(serverPath).href);
    bridgeInstance = await mod.startBridgeServer({
      port: 8080,
      apiKey: bridgeConfig.bridgeKey,
      dataDir,
    });
    bridgeConfig = {
      isElectron: true,
      bridgeUrl: `http://127.0.0.1:${bridgeInstance.port}`,
      bridgeKey: bridgeConfig.bridgeKey,
    };
    fs.writeFileSync(logFile, `OK port=${bridgeInstance.port}\n`);
  } catch (err) {
    console.error('[Electron] No se pudo iniciar el puente WhatsApp integrado:', err);
    try {
      fs.mkdirSync(app.getPath('userData'), { recursive: true });
      fs.writeFileSync(logFile, `ERR ${err?.stack || err}\n`);
    } catch {
      // ignore
    }
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'MechFlow CRM — Cotizador CNC & WhatsApp',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Abrir enlaces externos (ej. wa.me o Google AI Studio) en el navegador del sistema
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  const fs = require('fs');
  const rendererLog = path.join(app.getPath('userData'), 'renderer.log');
  mainWindow.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    if (level >= 3) {
      try {
        fs.appendFileSync(rendererLog, `[console:${level}] ${message} (${sourceId}:${line})\n`);
      } catch {}
    }
  });
  mainWindow.webContents.on('did-fail-load', (_e, errorCode, errorDesc, validatedURL) => {
    try {
      fs.appendFileSync(rendererLog, `[did-fail-load] ${errorCode} ${errorDesc} ${validatedURL}\n`);
    } catch {}
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await bootBridge();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  try {
    bridgeInstance?.close?.();
  } catch {
    // ignore
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

