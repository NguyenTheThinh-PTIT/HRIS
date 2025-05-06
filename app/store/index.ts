import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import { persistConfig } from './persistConfig';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';

// Import reducers
import authReducer from './authSlice';
import notificationReducer from './notificationSlice'
import chatReducer from './chatSlice'

// Combine reducers
const rootReducer = combineReducers({
  auth: authReducer,
  notification: notificationReducer,
  chat: chatReducer,
});

// Tạo persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Cấu hình store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

// Tạo persistor
export const persistor = persistStore(store);

// Định nghĩa các kiểu dữ liệu
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Hooks tùy chỉnh để sử dụng trong component
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;