// src/socketService.ts
import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'; // NOT 'stompjs'
import { store } from '../store';
import { addNotification } from '../store/notificationSlice';
import { addMessage } from '../store/chatSlice';

let stompClient: Client | null = null;

export const connectSocket = (token: string) => {
  if (stompClient && stompClient.connected) return; // không kết nối trùng
  const socket = new SockJS('http://localhost:8080/ws?token='+ token);
  stompClient = new Client({
    webSocketFactory: () => socket,
    onConnect: () => {
      console.log('✅ WebSocket connected');

      stompClient?.subscribe('/user/queue/notifications', (msg) => {
        const payload = JSON.parse(msg.body);
        console.log("new noti", payload);
        store.dispatch(addNotification(payload));
      });

      stompClient?.subscribe('/user/queue/messages', (msg) => {
        const payload = JSON.parse(msg.body);
        store.dispatch(addMessage(payload));
        console.log(payload)
        // onMessageCallback(payload);
      });
    },
    onStompError: (frame) => {
      console.error('WebSocket error:', frame.body);
    },
    debug: () => {},
  });

  stompClient.activate();
};

export const disconnectSocket = () => {
  if (stompClient) {
    stompClient.deactivate();
    stompClient = null;
  }
};

export const sendMessage = (msg: {
  sender: string;
  receiver: string;
  taskId: string;
  content: string;
  type: string;
}) => {
  if (stompClient && stompClient.connected) {
    stompClient.publish({ destination: '/app/chat.send', body: JSON.stringify(msg) });
  } else {
    console.warn('WebSocket not connected!');
  }
};

export const subscribeToMessages = (callback: (msg: any) => void) => {
  if (!stompClient || !stompClient.connected) {
    console.error("🚨 WebSocket chưa kết nối, vui lòng đảm bảo đã kết nối trước khi subscribe");
    return;
  }

  stompClient.subscribe('/user/queue/messages', (msg) => {
    const payload = JSON.parse(msg.body);
    callback(payload);
  });
};
