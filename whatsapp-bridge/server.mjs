import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pino from 'pino';
import QRCode from 'qrcode';
import makeWASocketPkg, {
  DisconnectReason,
  downloadMediaMessage,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';

const makeWASocket = makeWASocketPkg?.default || makeWASocketPkg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logger = pino({ level: 'warn' });

function normalizeJid(numberOrJid) {
  const s = String(numberOrJid || '').trim();
  if (s.includes('@')) return s;
  const digits = s.replace(/\D/g, '');
  return `${digits}@s.whatsapp.net`;
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, apikey, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 25 * 1024 * 1024) reject(new Error('Payload demasiado grande'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

export async function startBridgeServer(options = {}) {
  const desiredPort = Number(options.port ?? process.env.PORT ?? 8080);
  const apiKey = options.apiKey ?? process.env.AUTHENTICATION_API_KEY ?? 'mechflow_evo_2026';
  const dataDir = options.dataDir ?? process.env.MECHFLOW_DATA_DIR ?? __dirname;
  const authDir = path.join(dataDir, 'auth_info');
  const storeFile = path.join(dataDir, 'store.json');

  fs.mkdirSync(dataDir, { recursive: true });

  const state = {
    sock: null,
    connectionState: 'close',
    qrDataUrl: '',
    qrRaw: '',
    starting: false,
    stopped: false,
    chats: new Map(),
    messagesByJid: new Map(),
    rawMessageById: new Map(),
  };

  function loadStoreFromDisk() {
    try {
      if (!fs.existsSync(storeFile)) return;
      const saved = JSON.parse(fs.readFileSync(storeFile, 'utf8'));
      if (Array.isArray(saved.chats)) {
        saved.chats.forEach((c) => state.chats.set(c.remoteJid, c));
      }
      if (saved.messagesByJid && typeof saved.messagesByJid === 'object') {
        Object.entries(saved.messagesByJid).forEach(([jid, msgs]) => {
          if (Array.isArray(msgs)) {
            state.messagesByJid.set(jid, msgs);
            msgs.forEach((m) => {
              if (m?.key?.id) state.rawMessageById.set(m.key.id, m);
            });
          }
        });
      }
    } catch (err) {
      console.warn('No se pudo leer store.json previo:', err.message);
    }
  }

  let saveTimer = null;
  function scheduleSaveStore() {
    if (saveTimer || state.stopped) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      try {
        const messagesObj = {};
        for (const [jid, list] of state.messagesByJid.entries()) {
          messagesObj[jid] = list.slice(-60);
        }
        fs.writeFileSync(
          storeFile,
          JSON.stringify(
            {
              chats: Array.from(state.chats.values()),
              messagesByJid: messagesObj,
            },
            null,
            2
          )
        );
      } catch (err) {
        console.warn('Error guardando store.json:', err.message);
      }
    }, 600);
  }

  function upsertMessage(msg) {
    const jid = msg?.key?.remoteJid;
    const msgId = msg?.key?.id;
    if (!jid || !msgId || !jid.endsWith('@s.whatsapp.net')) return;

    const list = state.messagesByJid.get(jid) || [];
    if (!list.some((m) => m.key?.id === msgId)) {
      list.push(msg);
      if (list.length > 80) list.splice(0, list.length - 80);
      state.messagesByJid.set(jid, list);
    }
    state.rawMessageById.set(msgId, msg);

    const tsMs = Number(msg.messageTimestamp || Math.floor(Date.now() / 1000)) * 1000;
    const prevChat = state.chats.get(jid) || {
      remoteJid: jid,
      id: jid,
      pushName: '',
      name: '',
      unreadCount: 0,
      updatedAt: tsMs,
    };
    state.chats.set(jid, {
      ...prevChat,
      pushName: msg.pushName && !msg.key.fromMe ? msg.pushName : prevChat.pushName,
      updatedAt: Math.max(prevChat.updatedAt || 0, tsMs),
      unreadCount: msg.key.fromMe ? prevChat.unreadCount : (prevChat.unreadCount || 0) + 1,
    });
    scheduleSaveStore();
  }

  async function startWhatsAppSocket() {
    if (state.stopped || state.starting || state.connectionState === 'open') return;
    state.starting = true;
    state.connectionState = 'connecting';

    try {
      fs.mkdirSync(authDir, { recursive: true });
      const { state: authState, saveCreds } = await useMultiFileAuthState(authDir);
      const { version } = await fetchLatestBaileysVersion().catch(() => ({
        version: [2, 3000, 1015901307],
      }));

      const sock = makeWASocket({
        version,
        auth: authState,
        logger,
        printQRInTerminal: false,
        syncFullHistory: false,
        markOnlineOnConnect: false,
      });
      state.sock = sock;

      sock.ev.on('creds.update', saveCreds);

      sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
          state.qrRaw = qr;
          state.qrDataUrl = await QRCode.toDataURL(qr);
          state.connectionState = 'connecting';
        }

        if (connection === 'open') {
          state.connectionState = 'open';
          state.qrDataUrl = '';
          state.qrRaw = '';
          state.starting = false;
        } else if (connection === 'close') {
          const statusCode = lastDisconnect?.error?.output?.statusCode;
          const loggedOut = statusCode === DisconnectReason.loggedOut;
          state.connectionState = 'close';
          state.starting = false;
          state.sock = null;

          if (loggedOut) {
            fs.rmSync(authDir, { recursive: true, force: true });
            state.qrDataUrl = '';
          } else if (!state.stopped) {
            setTimeout(() => startWhatsAppSocket(), 3500);
          }
        }
      });

      sock.ev.on('chats.upsert', (chats) => {
        chats.forEach((c) => {
          if (!c.id?.endsWith('@s.whatsapp.net')) return;
          const prev = state.chats.get(c.id) || {};
          state.chats.set(c.id, {
            remoteJid: c.id,
            id: c.id,
            name: c.name || prev.name || '',
            pushName: c.name || prev.pushName || '',
            unreadCount: Number(c.unreadCount ?? prev.unreadCount ?? 0),
            updatedAt: c.conversationTimestamp
              ? Number(c.conversationTimestamp) * 1000
              : prev.updatedAt || Date.now(),
          });
        });
        scheduleSaveStore();
      });

      sock.ev.on('contacts.upsert', (contacts) => {
        contacts.forEach((c) => {
          if (!c.id?.endsWith('@s.whatsapp.net')) return;
          const prev = state.chats.get(c.id);
          if (prev) {
            state.chats.set(c.id, {
              ...prev,
              name: c.name || c.notify || prev.name,
              pushName: c.notify || c.name || prev.pushName,
            });
          }
        });
        scheduleSaveStore();
      });

      sock.ev.on('messaging-history.set', ({ chats, messages }) => {
        (chats || []).forEach((c) => {
          if (!c.id?.endsWith('@s.whatsapp.net')) return;
          const prev = state.chats.get(c.id) || {};
          state.chats.set(c.id, {
            remoteJid: c.id,
            id: c.id,
            name: c.name || prev.name || '',
            pushName: c.name || prev.pushName || '',
            unreadCount: Number(c.unreadCount ?? prev.unreadCount ?? 0),
            updatedAt: c.conversationTimestamp
              ? Number(c.conversationTimestamp) * 1000
              : prev.updatedAt || Date.now(),
          });
        });
        (messages || []).forEach((m) => upsertMessage(m));
      });

      sock.ev.on('messages.upsert', ({ messages }) => {
        (messages || []).forEach((m) => upsertMessage(m));
      });
    } catch (err) {
      state.starting = false;
      state.connectionState = 'close';
      console.error('[WhatsApp Bridge] Error iniciando socket:', err);
    }
  }

  async function waitForQrOrOpen(timeoutMs = 6000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (state.connectionState === 'open' || state.qrDataUrl) return;
      await new Promise((r) => setTimeout(r, 250));
    }
  }

  loadStoreFromDisk();
  if (fs.existsSync(path.join(authDir, 'creds.json'))) {
    startWhatsAppSocket();
  }

  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, apikey, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      });
      res.end();
      return;
    }

    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = reqUrl.pathname;

    if (pathname === '/' && req.method === 'GET') {
      sendJson(res, 200, {
        ok: true,
        service: 'MechFlow WhatsApp Bridge (integrado)',
        state: state.connectionState,
      });
      return;
    }

    const reqKey = req.headers.apikey || '';
    if (apiKey && reqKey !== apiKey) {
      sendJson(res, 401, { message: 'API Key inválida' });
      return;
    }

    try {
      const stateMatch = pathname.match(/^\/instance\/connectionState\/([^/]+)$/);
      if (stateMatch && req.method === 'GET') {
        sendJson(res, 200, {
          instance: {
            instanceName: decodeURIComponent(stateMatch[1]),
            state: state.connectionState,
          },
        });
        return;
      }

      const connectMatch = pathname.match(/^\/instance\/connect\/([^/]+)$/);
      if ((pathname === '/instance/create' && req.method === 'POST') || (connectMatch && req.method === 'GET')) {
        if (state.connectionState !== 'open') {
          startWhatsAppSocket();
          await waitForQrOrOpen(6000);
        }
        sendJson(res, 200, {
          instance: { state: state.connectionState },
          base64: state.qrDataUrl || '',
          qrcode: { base64: state.qrDataUrl || '' },
          code: state.qrRaw || '',
        });
        return;
      }

      const findChatsMatch = pathname.match(/^\/chat\/findChats\/([^/]+)$/);
      if (findChatsMatch && req.method === 'POST') {
        const sorted = Array.from(state.chats.values()).sort(
          (a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0)
        );
        sendJson(res, 200, sorted);
        return;
      }

      const findMsgsMatch = pathname.match(/^\/chat\/findMessages\/([^/]+)$/);
      if (findMsgsMatch && req.method === 'POST') {
        const body = await readBody(req);
        const remoteJid = body?.where?.key?.remoteJid;
        const offset = Number(body?.offset || 25);
        const list = remoteJid ? state.messagesByJid.get(remoteJid) || [] : [];
        sendJson(res, 200, {
          messages: {
            records: list.slice(-offset),
          },
        });
        return;
      }

      const mediaMatch = pathname.match(/^\/chat\/getBase64FromMediaMessage\/([^/]+)$/);
      if (mediaMatch && req.method === 'POST') {
        const body = await readBody(req);
        const msgId = body?.message?.key?.id;
        const rawMsg = state.rawMessageById.get(msgId);
        if (!rawMsg) {
          sendJson(res, 404, { message: 'Mensaje multimedia no encontrado.' });
          return;
        }
        const buffer = await downloadMediaMessage(
          rawMsg,
          'buffer',
          {},
          {
            logger,
            reuploadRequest: state.sock?.updateMediaMessage,
          }
        );
        const m = rawMsg.message || {};
        const inner = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m;
        const mimetype =
          inner.documentMessage?.mimetype ||
          inner.documentWithCaptionMessage?.message?.documentMessage?.mimetype ||
          inner.imageMessage?.mimetype ||
          'application/octet-stream';
        sendJson(res, 200, {
          base64: Buffer.from(buffer).toString('base64'),
          mimetype,
        });
        return;
      }

      const sendTextMatch = pathname.match(/^\/message\/sendText\/([^/]+)$/);
      if (sendTextMatch && req.method === 'POST') {
        if (!state.sock || state.connectionState !== 'open') {
          sendJson(res, 400, { message: 'WhatsApp no está conectado aún. Genera y escanea el QR.' });
          return;
        }
        const body = await readBody(req);
        const jid = normalizeJid(body.number);
        const sent = await state.sock.sendMessage(jid, { text: String(body.text || '') });
        if (sent) upsertMessage(sent);
        sendJson(res, 201, { ok: true, key: sent?.key });
        return;
      }

      const sendMediaMatch = pathname.match(/^\/message\/sendMedia\/([^/]+)$/);
      if (sendMediaMatch && req.method === 'POST') {
        if (!state.sock || state.connectionState !== 'open') {
          sendJson(res, 400, { message: 'WhatsApp no está conectado aún.' });
          return;
        }
        const body = await readBody(req);
        const jid = normalizeJid(body.number);
        const buffer = Buffer.from(String(body.media || ''), 'base64');
        const payload =
          body.mediatype === 'document'
            ? {
                document: buffer,
                mimetype: body.mimetype || 'application/pdf',
                fileName: body.fileName || 'cotizacion.pdf',
                caption: body.caption || '',
              }
            : {
                image: buffer,
                mimetype: body.mimetype || 'image/png',
                caption: body.caption || '',
              };
        const sent = await state.sock.sendMessage(jid, payload);
        if (sent) upsertMessage(sent);
        sendJson(res, 201, { ok: true, key: sent?.key });
        return;
      }

      sendJson(res, 404, { message: `Ruta no encontrada: ${pathname}` });
    } catch (err) {
      console.error('[WhatsApp Bridge] Error HTTP:', err);
      sendJson(res, 500, { message: err?.message || 'Error interno del puente WhatsApp' });
    }
  });

  const listenOnPort = (portToTry) =>
    new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(portToTry, '127.0.0.1', () => {
        server.removeListener('error', reject);
        const addr = server.address();
        resolve(typeof addr === 'object' && addr ? addr.port : portToTry);
      });
    });

  let actualPort;
  try {
    actualPort = await listenOnPort(desiredPort);
  } catch (err) {
    if (err.code === 'EADDRINUSE' && desiredPort !== 0) {
      actualPort = await listenOnPort(0);
    } else {
      throw err;
    }
  }

  return {
    port: actualPort,
    close: () => {
      state.stopped = true;
      try {
        state.sock?.end?.();
      } catch {
        // ignore
      }
      server.close();
    },
  };
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  startBridgeServer().then(({ port }) => {
    console.log(`MechFlow WhatsApp Bridge escuchando en http://127.0.0.1:${port}`);
  });
}
