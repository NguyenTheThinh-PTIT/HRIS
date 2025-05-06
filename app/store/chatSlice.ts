// src/slices/chatSlice.ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface ChatMessage {
  sender: string;
  receiver: string;
  taskId: string;
  content: string;
  type: 'text' | 'image' | 'file';
  timestamp?: string;
}

const chatSlice = createSlice({
  name: 'chat',
  initialState: [] as ChatMessage[],
  reducers: {
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.push(action.payload);
    },
    clearChat: () => [],
  },
});

export const { addMessage, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
