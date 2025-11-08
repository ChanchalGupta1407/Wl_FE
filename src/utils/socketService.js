import { io } from 'socket.io-client';
import { getBaseurl } from './Constant';



let socket;
let lastErrorLogTime = 0;
const ERROR_LOG_INTERVAL = 5000; // 5 seconds

export const connectSocket = (token) => {
  const base = getBaseurl();
  if (!base) {
    console.error('Base URL is not defined');
    return;
  }
  const SOCKET_URL = base.replace('/api', ''); // Use baseUrl from Constant.js and remove /api suffix
  console.info('Attempting to connect socket...');
  if (!token) {
    console.warn('No authentication token provided for socket connection.');
    return;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token: token,
    },
    transports: ['websocket'], // Force websocket to avoid polling
  });

  socket.on('connect', () => {
    console.log('Socket connected!');
    lastErrorLogTime = 0; // Reset on successful connection
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected!');
  });

  socket.on('connect_error', (err) => {
    const now = Date.now();
    if (now - lastErrorLogTime > ERROR_LOG_INTERVAL) {
      console.error('Socket connection error:', err.message);
      lastErrorLogTime = now;
    }
  });

  socket.on('messageError', (data) => {
    console.error('Socket message error:', data);
    // You might want to show a toast notification here
  });

  return socket;
};

export const disconnectSocket = () => {
  console.info('Attempting to disconnect socket...');
  if (socket) {
    socket.disconnect();
  }
};

export const getSocket = () => {
  if (!socket) {
    console.warn('Socket not connected. Call connectSocket first.');
  }
  return socket;
};
