import { io } from 'socket.io-client';
import { baseUrl } from './Constant';

const SOCKET_URL = baseUrl.replace('/api', ''); // Use baseUrl from Constant.js and remove /api suffix

let socket;

export const connectSocket = (token) => {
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
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected!');
  });

  socket.on('connect_error', (err) => {
    console.error('Socket connection error:', err.message);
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
