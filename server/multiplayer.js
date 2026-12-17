import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { randomInt, randomUUID } from 'node:crypto';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocket, WebSocketServer } from 'ws';

const ROOM_CODE_LENGTH = 6;
const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_PLAYERS_PER_ROOM = 8;
const MAX_ROOMS = 200;
const ROOM_IDLE_MS = 3 * 60 * 60 * 1000;
const MESSAGE_RATE_MS = 80;
const VALID_TRACKS = new Set([
  'sunset', 'alpine', 'neon', 'canyon', 'coastal',
  'forest', 'frozen', 'volcano', 'tokyo', 'grand-prix',
]);
const PROJECT_ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST_ROOT = resolve(PROJECT_ROOT, 'dist');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function normalizeName(value) {
  if (typeof value !== 'string') return 'Racer';
  const name = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 16);
  return name || 'Racer';
}

function normalizeColor(value) {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value : '#e11d48';
}

function createRoomCode(rooms) {
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      code += ROOM_CODE_CHARS[randomInt(ROOM_CODE_CHARS.length)];
    }
    if (!rooms.has(code)) return code;
  }
  throw new Error('Unable to allocate a unique room code.');
}

function publicPlayer(player) {
  return {
    id: player.id,
    name: player.name,
    color: player.color,
    ready: player.ready,
    state: player.state,
  };
}

function send(socket, payload) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

function sendRoomState(room, type = 'room-update', recipient = null) {
  const players = Array.from(room.players.values(), publicPlayer);
  for (const player of room.players.values()) {
    if (recipient && player.id !== recipient.id) continue;
    send(player.socket, {
      type,
      roomId: room.id,
      selfId: player.id,
      hostId: room.hostId,
      trackId: room.trackId,
      startedAt: room.startedAt,
      players,
    });
  }
}

function makePlayerState(message) {
  const state = message?.state;
  if (!state || typeof state !== 'object') return null;
  const fields = ['x', 'y', 'z', 'yaw', 'score', 'distance', 'kmh'];
  if (!fields.every((field) => Number.isFinite(state[field]))) return null;
  if (Math.abs(state.x) > 1000 || Math.abs(state.y) > 100 || Math.abs(state.z) > 1_000_000) return null;
  if (Math.abs(state.yaw) > Math.PI * 2 || state.score < 0 || state.score > 1_000_000_000) return null;
  if (state.distance < 0 || state.distance > 1_000_000 || state.kmh < 0 || state.kmh > 500) return null;
  return Object.fromEntries(fields.map((field) => [field, state[field]]));
}

function serveStaticFile(request, response) {
  if (request.method !== 'GET' || !existsSync(resolve(DIST_ROOT, 'index.html'))) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Invalid URL');
    return;
  }

  const requestedFile = resolve(DIST_ROOT, `.${pathname}`);
  if (requestedFile !== DIST_ROOT && !requestedFile.startsWith(`${DIST_ROOT}${sep}`)) {
    response.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Forbidden');
    return;
  }

  const file = existsSync(requestedFile) && statSync(requestedFile).isFile()
    ? requestedFile
    : resolve(DIST_ROOT, 'index.html');
  response.writeHead(200, {
    'content-type': MIME_TYPES[extname(file)] || 'application/octet-stream',
    'x-content-type-options': 'nosniff',
  });
  createReadStream(file).pipe(response);
}

export function createMultiplayerServer({ host = '127.0.0.1', port = 0 } = {}) {
  const rooms = new Map();
  const httpServer = createServer((request, response) => {
    if (request.url === '/health') {
      response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify({ status: 'ok', rooms: rooms.size }));
      return;
    }
    serveStaticFile(request, response);
  });
  const webSocketServer = new WebSocketServer({
    noServer: true,
    maxPayload: 8192,
    perMessageDeflate: false,
  });

  function removePlayer(socket) {
    const room = rooms.get(socket.roomId);
    if (!room || !socket.playerId) return;

    const departingPlayerId = socket.playerId;
    room.players.delete(departingPlayerId);
    socket.roomId = null;
    socket.playerId = null;

    if (room.players.size === 0) {
      rooms.delete(room.id);
      return;
    }
    if (room.hostId === departingPlayerId) {
      room.hostId = room.players.keys().next().value;
    }
    room.lastActivity = Date.now();
    sendRoomState(room);
  }

  function joinRoom(socket, room, name, color) {
    const player = {
      id: randomUUID(),
      name: normalizeName(name),
      color: normalizeColor(color),
      ready: false,
      state: null,
      socket,
      lastStateAt: 0,
    };
    room.players.set(player.id, player);
    room.lastActivity = Date.now();
    socket.roomId = room.id;
    socket.playerId = player.id;
    return player;
  }

  httpServer.on('upgrade', (request, socket, head) => {
    if (new URL(request.url, 'http://localhost').pathname !== '/multiplayer') {
      socket.destroy();
      return;
    }

    const allowedOrigins = (process.env.MULTIPLAYER_ALLOWED_ORIGINS || '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
    const requestOrigin = request.headers.origin;
    if (allowedOrigins.length > 0 && requestOrigin && !allowedOrigins.includes(requestOrigin)) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }

    webSocketServer.handleUpgrade(request, socket, head, (client) => {
      webSocketServer.emit('connection', client, request);
    });
  });

  webSocketServer.on('connection', (socket) => {
    socket.roomId = null;
    socket.playerId = null;

    socket.on('message', (raw) => {
      let message;
      try {
        message = JSON.parse(raw.toString());
      } catch {
        send(socket, { type: 'error', message: 'Invalid room message.' });
        return;
      }

      if (message?.type === 'create-room') {
        if (socket.roomId) {
          send(socket, { type: 'error', message: 'Leave your current room before creating another.' });
          return;
        }
        if (rooms.size >= MAX_ROOMS) {
          send(socket, { type: 'error', message: 'The room service is full. Try again later.' });
          return;
        }
        const trackId = VALID_TRACKS.has(message.trackId) ? message.trackId : 'sunset';
        let room;
        try {
          room = {
            id: createRoomCode(rooms),
            hostId: null,
            trackId,
            startedAt: null,
            players: new Map(),
            lastActivity: Date.now(),
          };
        } catch (error) {
          send(socket, { type: 'error', message: error.message });
          return;
        }
        rooms.set(room.id, room);
        const player = joinRoom(socket, room, message.name, message.color);
        room.hostId = player.id;
        sendRoomState(room, 'room');
        return;
      }

      if (message?.type === 'join-room') {
        if (socket.roomId) {
          send(socket, { type: 'error', message: 'Leave your current room before joining another.' });
          return;
        }
        const roomId = typeof message.roomId === 'string' ? message.roomId.trim().toUpperCase() : '';
        const room = rooms.get(roomId);
        if (!room) {
          send(socket, { type: 'error', message: 'That invite is invalid or the room has closed.' });
          return;
        }
        if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
          send(socket, { type: 'error', message: 'That race room is full.' });
          return;
        }
        const joinedPlayer = joinRoom(socket, room, message.name, message.color);
        sendRoomState(room, 'room', joinedPlayer);
        sendRoomState(room);
        return;
      }

      const room = rooms.get(socket.roomId);
      const player = room?.players.get(socket.playerId);
      if (!room || !player) {
        send(socket, { type: 'error', message: 'Join a race room first.' });
        return;
      }
      room.lastActivity = Date.now();

      if (message?.type === 'ready') {
        player.ready = Boolean(message.ready);
        sendRoomState(room);
      } else if (message?.type === 'start-race') {
        if (player.id !== room.hostId) {
          send(socket, { type: 'error', message: 'Only the room host can start the race.' });
          return;
        }
        if (VALID_TRACKS.has(message.trackId)) room.trackId = message.trackId;
        room.startedAt = Date.now() + 2500;
        for (const member of room.players.values()) {
          member.ready = true;
          member.state = null;
        }
        sendRoomState(room);
      } else if (message?.type === 'player-state') {
        const now = Date.now();
        if (now - player.lastStateAt < MESSAGE_RATE_MS) return;
        const state = makePlayerState(message);
        if (!state) {
          send(socket, { type: 'error', message: 'Invalid racing state update.' });
          return;
        }
        player.lastStateAt = now;
        player.state = state;
        const packet = { type: 'player-state', player: publicPlayer(player) };
        for (const member of room.players.values()) send(member.socket, packet);
      } else if (message?.type === 'race-finished') {
        if (!Number.isFinite(message.distance) || message.distance < 0 || message.distance > 1_000_000) {
          send(socket, { type: 'error', message: 'Invalid race finish distance.' });
          return;
        }
        player.state = {
          ...player.state,
          distance: Math.floor(message.distance),
          finished: true,
        };
        const packet = { type: 'player-state', player: publicPlayer(player) };
        for (const member of room.players.values()) send(member.socket, packet);
      } else if (message?.type === 'leave-room') {
        removePlayer(socket);
      } else {
        send(socket, { type: 'error', message: 'Unknown room message.' });
      }
    });

    socket.on('close', () => removePlayer(socket));
  });

  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - ROOM_IDLE_MS;
    for (const [roomId, room] of rooms) {
      if (room.lastActivity >= cutoff) continue;
      for (const player of room.players.values()) {
        player.socket.close(1000, 'Room expired');
      }
      rooms.delete(roomId);
    }
  }, 60_000);
  cleanupTimer.unref();

  return {
    httpServer,
    webSocketServer,
    listen: () => new Promise((resolveListen, reject) => {
      httpServer.once('error', reject);
      httpServer.listen(port, host, () => {
        httpServer.off('error', reject);
        resolveListen(httpServer.address());
      });
    }),
    close: () => new Promise((resolveClose, reject) => {
      clearInterval(cleanupTimer);
      for (const room of rooms.values()) {
        for (const player of room.players.values()) player.socket.close();
      }
      rooms.clear();
      webSocketServer.close();
      httpServer.close((error) => error ? reject(error) : resolveClose());
    }),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || process.env.MULTIPLAYER_PORT || 3001);
  const server = createMultiplayerServer({ host: '0.0.0.0', port });
  server.listen().then(({ port: listeningPort }) => {
    console.log(`Racing room server listening on port ${listeningPort}`);
  }).catch((error) => {
    console.error('Unable to start racing room server.', error);
    process.exitCode = 1;
  });
}
