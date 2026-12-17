import { useCallback, useEffect, useRef, useState } from 'react';

function getMultiplayerUrl(serverUrl) {
  const configuredUrl = serverUrl || import.meta.env.VITE_MULTIPLAYER_URL;
  if (configuredUrl) return configuredUrl;

  const url = new URL('/multiplayer', window.location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.toString();
}

function mergePlayerState(players, nextPlayer) {
  const index = players.findIndex((player) => player.id === nextPlayer.id);
  if (index < 0) return [...players, nextPlayer];
  return players.map((player, playerIndex) => playerIndex === index
    ? { ...player, ...nextPlayer }
    : player);
}

export function useRacingMultiplayer({ enabled, serverUrl }) {
  const [room, setRoom] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const socketRef = useRef(null);

  const updateRoom = useCallback((message) => {
    setRoom((previous) => {
      const next = {
        roomId: message.roomId,
        selfId: message.selfId ?? previous?.selfId,
        hostId: message.hostId,
        trackId: message.trackId,
        startedAt: message.startedAt,
        players: message.players,
      };
      return next;
    });
    setStatus('connected');
  }, []);

  const connectToRoom = useCallback((request) => {
    if (!enabled) {
      const message = 'Multiplayer is disabled. Enable it in multiplayer settings first.';
      setError(message);
      setStatus('error');
      return Promise.reject(new Error(message));
    }

    const currentSocket = socketRef.current;
    if (currentSocket && currentSocket.readyState < WebSocket.CLOSING) {
      currentSocket.close();
    }

    let url;
    try {
      url = getMultiplayerUrl(serverUrl);
    } catch (error) {
      const message = 'Enter a valid WebSocket server address in multiplayer settings.';
      setError(message);
      setStatus('error');
      return Promise.reject(new Error(message, { cause: error }));
    }

    setError('');
    setStatus('connecting');

    return new Promise((resolveRoom, rejectRoom) => {
      let settled = false;
      let roomReceived = false;
      const socket = new WebSocket(url);
      socketRef.current = socket;

      const rejectOnce = (message) => {
        setError(message);
        if (!settled) {
          settled = true;
          rejectRoom(new Error(message));
          if (!roomReceived && socket.readyState < WebSocket.CLOSING) socket.close();
        }
      };

      socket.addEventListener('open', () => {
        socket.send(JSON.stringify(request));
      }, { once: true });

      socket.addEventListener('message', (event) => {
        let message;
        try {
          message = JSON.parse(event.data);
        } catch {
          rejectOnce('The race server sent an unreadable response.');
          return;
        }

        if (message.type === 'error') {
          rejectOnce(message.message || 'The race room request failed.');
          return;
        }

        if (message.type === 'room' || message.type === 'room-update') {
          updateRoom(message);
          roomReceived = true;
          if (!settled) {
            settled = true;
            resolveRoom(message);
          }
          return;
        }

        if (message.type === 'player-state' && message.player) {
          setRoom((previous) => {
            if (!previous) return previous;
            const next = {
              ...previous,
              players: mergePlayerState(previous.players, message.player),
            };
            return next;
          });
        }
      });

      socket.addEventListener('error', () => {
        setStatus('error');
        rejectOnce('Could not connect to the race server. Make sure multiplayer is enabled.');
      });

      socket.addEventListener('close', () => {
        if (socketRef.current !== socket) return;
        socketRef.current = null;
        setRoom(null);
        setStatus(roomReceived ? 'error' : 'idle');
        if (roomReceived) {
          setError('The connection to the race room was lost.');
          return;
        }
        if (!roomReceived && !settled) {
          rejectOnce('The race server closed the connection before joining the room.');
        }
      });
    });
  }, [enabled, serverUrl, updateRoom]);

  const createRoom = useCallback((name, color, trackId) => connectToRoom({
    type: 'create-room',
    name,
    color,
    trackId,
  }), [connectToRoom]);

  const joinRoom = useCallback((roomId, name, color) => connectToRoom({
    type: 'join-room',
    roomId,
    name,
    color,
  }), [connectToRoom]);

  const sendMessage = useCallback((message) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setError('Your race-room connection was lost.');
      return false;
    }
    socket.send(JSON.stringify(message));
    return true;
  }, []);

  const setReady = useCallback((ready) => sendMessage({ type: 'ready', ready }), [sendMessage]);
  const startRace = useCallback((trackId) => sendMessage({ type: 'start-race', trackId }), [sendMessage]);
  const sendPlayerState = useCallback((state) => sendMessage({ type: 'player-state', state }), [sendMessage]);
  const sendRaceFinished = useCallback((distance) => sendMessage({ type: 'race-finished', distance }), [sendMessage]);
  const clearError = useCallback(() => setError(''), []);
  const testConnection = useCallback((targetUrl) => {
    let url;
    try {
      url = getMultiplayerUrl(targetUrl || serverUrl);
    } catch (error) {
      return Promise.reject(new Error('Enter a valid WebSocket server address.', { cause: error }));
    }

    return new Promise((resolveConnection, rejectConnection) => {
      let settled = false;
      const socket = new WebSocket(url);
      const timeout = setTimeout(() => {
        if (settled) return;
        settled = true;
        socket.close();
        rejectConnection(new Error('The server did not respond. Check the address and try again.'));
      }, 5000);
      const rejectOnce = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        rejectConnection(new Error('Could not reach that WebSocket server. Check the address and server status.'));
      };

      socket.addEventListener('open', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        socket.close(1000, 'Connection test complete');
        resolveConnection();
      }, { once: true });
      socket.addEventListener('error', rejectOnce, { once: true });
      socket.addEventListener('close', rejectOnce, { once: true });
    });
  }, [serverUrl]);
  const leaveRoom = useCallback(() => {
    const socket = socketRef.current;
    socketRef.current = null;
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'leave-room' }));
      socket.close(1000, 'Left race room');
    } else {
      socket?.close();
    }
    setRoom(null);
    setStatus('idle');
    setError('');
  }, []);

  useEffect(() => {
    if (!enabled && socketRef.current) leaveRoom();
  }, [enabled, leaveRoom]);

  useEffect(() => () => {
    const socket = socketRef.current;
    socketRef.current = null;
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'leave-room' }));
      socket.close(1000, 'Page closed');
    } else {
      socket?.close();
    }
  }, []);

  return {
    room,
    status,
    error,
    createRoom,
    joinRoom,
    setReady,
    startRace,
    sendPlayerState,
    sendRaceFinished,
    clearError,
    testConnection,
    leaveRoom,
  };
}
