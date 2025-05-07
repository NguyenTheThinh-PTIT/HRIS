import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { connectSocket, disconnectSocket } from '~/services/socketService';

interface User {
  id?: string;
  username?: string;
  fullName?: string;
  email?: string;
  roles?: any[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      const { user, token } = action.payload;
      state.user = {
        id: user.id,
        username: user.email,
        fullName: user.fullName,
        email: user.email,
        roles: user.roles || [],
      };
      state.token = token;
      state.isAuthenticated = true;
      // connectSocket(token);
    },
    clearCredentials: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      disconnectSocket();
    },
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;

// Selectors
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
export const selectAuthToken = (state: { auth: AuthState }) => state.auth.token;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;

export default authSlice.reducer;