import { io } from 'socket.io-client';
import { API_BASE_URL } from './api';

const socketBase = API_BASE_URL.replace('/api', '');

export function createGameSocket() {
  return io(socketBase, {
    transports: ['websocket']
  });
}
