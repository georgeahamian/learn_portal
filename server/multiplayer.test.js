import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { WebSocket } from 'ws';
import { createMultiplayerServer } from './multiplayer.js';

function readMessage(socket, type, timeoutMs = 2000) {
  return new Promise((resolveMessage, rejectMessage) => {
    const timeout = setTimeout(() => {
      socket.off('message', onMessage);
      rejectMessage(new Error(`Timed out waiting for ${type}.`));
    }, timeoutMs);
    const onMessage = (raw) => {
      const message = JSON.parse(raw.toString());
      if (message.type !== type) return;
      clearTimeout(timeout);
      socket.off('message', onMessage);
      resolveMessage(message);
    };
    socket.on('message', onMessage);
  });
}

async function openSocket(url) {
  const socket = new WebSocket(url);
  await once(socket, 'open');
  return socket;
}

test('rooms allow invited players to join, start together, and exchange validated race state', async (t) => {
  const service = createMultiplayerServer({ host: '127.0.0.1', port: 0 });
  const address = await service.listen();
  const url = `ws://127.0.0.1:${address.port}/multiplayer`;
  const host = await openSocket(url);
  const guest = await openSocket(url);
  t.after(async () => {
    host.close();
    guest.close();
    await service.close();
  });

  const hostRoomPromise = readMessage(host, 'room');
  host.send(JSON.stringify({
    type: 'create-room',
    name: 'Host',
    color: '#e11d48',
    trackId: 'alpine',
  }));
  const hostRoom = await hostRoomPromise;
  assert.match(hostRoom.roomId, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(hostRoom.players.length, 1);
  assert.equal(hostRoom.trackId, 'alpine');

  const guestRoomPromise = readMessage(guest, 'room');
  const hostUpdatePromise = readMessage(host, 'room-update');
  guest.send(JSON.stringify({
    type: 'join-room',
    roomId: hostRoom.roomId,
    name: 'Guest',
    color: '#2563eb',
  }));
  const [guestRoom, hostUpdate] = await Promise.all([guestRoomPromise, hostUpdatePromise]);
  assert.equal(guestRoom.players.length, 2);
  assert.equal(hostUpdate.players.length, 2);
  assert.notEqual(guestRoom.hostId, guestRoom.selfId);

  const unauthorizedStartPromise = readMessage(guest, 'error');
  guest.send(JSON.stringify({ type: 'start-race', trackId: 'alpine' }));
  assert.match((await unauthorizedStartPromise).message, /Only the room host/);

  const guestStartPromise = readMessage(guest, 'room-update');
  host.send(JSON.stringify({ type: 'start-race', trackId: 'alpine' }));
  const startedRoom = await guestStartPromise;
  assert.ok(startedRoom.startedAt > Date.now());
  assert.equal(startedRoom.trackId, 'alpine');

  const statePromise = readMessage(host, 'player-state');
  guest.send(JSON.stringify({
    type: 'player-state',
    state: { x: 2, y: 0, z: -16, yaw: 0.1, score: 120, distance: 45, kmh: 98 },
  }));
  const stateMessage = await statePromise;
  assert.equal(stateMessage.player.name, 'Guest');
  assert.equal(stateMessage.player.state.score, 120);

  const finishMessagePromise = readMessage(host, 'player-state');
  guest.send(JSON.stringify({ type: 'race-finished', distance: 187 }));
  const finishMessage = await finishMessagePromise;
  assert.equal(finishMessage.player.id, guestRoom.selfId);
  assert.equal(finishMessage.player.state.distance, 187);
  assert.equal(finishMessage.player.state.finished, true);

  const restartedRoomPromise = readMessage(guest, 'room-update');
  host.send(JSON.stringify({ type: 'start-race', trackId: 'alpine' }));
  const restartedRoom = await restartedRoomPromise;
  assert.ok(restartedRoom.players.every((player) => player.state === null));

  await new Promise((resolveDelay) => setTimeout(resolveDelay, 90));
  const errorPromise = readMessage(guest, 'error');
  guest.send(JSON.stringify({
    type: 'player-state',
    state: { x: 5000, y: 0, z: -16, yaw: 0, score: 120, distance: 45, kmh: 98 },
  }));
  assert.match((await errorPromise).message, /Invalid racing state/);
});
