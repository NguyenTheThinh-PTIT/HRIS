// src/slices/chatSlice.ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

// content
// : 
// "6"
// receiver
// : 
// "thinh@gmail.com"
// sender
// : 
// "nguyenvanb@example.com"
// taskId
// : 
// 43
// type
// : 
// "text"
interface ChatMessage {
  content: string;
  receiver: string;
  sender: string;
  taskId: number;
  type: string;
  createdAt: string;
}

const chatSlice = createSlice({
  name: 'chat',
  initialState: [] as ChatMessage[],
  reducers: {
    setMessage: (state, action: PayloadAction<ChatMessage[]>) => {
      return action.payload;
    },
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.unshift(action.payload);
    },
    clearChat: () => [],
  },
});


export const selectChat = (state: { chat: ChatMessage[] }) => state.chat;
export const { setMessage, addMessage, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
