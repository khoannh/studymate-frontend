import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy

let stompClient = null;

export const connectToChat = (roomID, onMessageReceived, token) => {
  const resolvedToken = token || localStorage.getItem('accessToken') || localStorage.getItem('token');
  
  if (!resolvedToken) {
    console.error('❌ No token found for WebSocket connection');
    return;
  }

  const socket = new SockJS(`${API_BASE}/ws`);

  stompClient = new Client({
    webSocketFactory: () => socket,
    reconnectDelay: 5000,
    debug: (str) => console.log(str),

    // 👇 Thêm JWT token ở đây
    connectHeaders: { Authorization: `Bearer ${resolvedToken}` },

    onConnect: () => {
      console.log('✅ Connected to WebSocket server');

      stompClient.subscribe(`/topic/room/${roomID}`, (message) => {
        try {
          const body = JSON.parse(message.body);
          console.log('📩 Received message:', body);
          onMessageReceived(body);
        } catch (error) {
          console.error('❌ Error parsing message:', error);
        }
      });
    },

    onStompError: (frame) => {
      console.error('❌ STOMP error:', frame.headers['message']);
      console.error('❌ Full frame:', frame);
    },

    onWebSocketError: (error) => {
      console.error('❌ WebSocket error:', error);
    }
  });

  stompClient.activate();
};

export const sendMessage = (roomID, content, token) => {
  if (!stompClient || !stompClient.connected) {
    console.warn('⚠️ STOMP client not ready yet, retrying...');
    setTimeout(() => sendMessage(roomID, content, token), 500);
    return;
  }

  const msg = {
    content,
    roomID,
  };

  console.log('📤 Sending message with token:', token ? 'Bearer ***' : 'null');

  stompClient.publish({
    destination: '/app/chat.sendMessage',
    body: JSON.stringify(msg),
    headers: { 
      Authorization: `Bearer ${token}`,
      'content-type': 'application/json'
    },
  });

  console.log('📤 Sent message:', msg);
};

export const disconnectChat = () => {
  if (stompClient) {
    stompClient.deactivate();
    console.log('🔌 Disconnected from WebSocket');
  }
};