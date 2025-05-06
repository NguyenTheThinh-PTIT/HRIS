import { persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // localStorage

// Cấu hình cho redux-persist
export const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth', 'notification'], // store notification and auth and chat
};