import { onShutdown } from '@netlify/server';
import { createMultiplayerServer } from '../../server/multiplayer.js';

// Runs the Street Racing room service on Netlify Server. Netlify sends
// requests (including WebSocket upgrades) to the exported http.Server, so we
// don't call listen() here.
const { httpServer, webSocketServer } = createMultiplayerServer();

onShutdown(async ({ drained }) => {
  // Tell connected racers the server is restarting so they can rejoin quickly.
  for (const client of webSocketServer.clients) {
    client.close(1012, 'Server restarting');
  }
  await drained;
});

export default httpServer;

export const config = {
  path: '/multiplayer',
};
