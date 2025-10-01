import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginPending: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginFulfilled: (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.accessToken || action.payload.token || null;
      state.refreshToken = action.payload.refreshToken || null;
      state.isAuthenticated = true;
    },
    loginRejected: (state, action) => {
      state.loading = false;
      state.error = action.payload?.message || 'An unknown error occurred';
    },
    registerPending: (state) => {
      state.loading = true;
      state.error = null;
    },
    registerFulfilled: (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    registerRejected: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logoutPending: (state) => {
      state.loading = true;
      state.error = null;
    },
    logoutFulfilled: (state) => {
      state.loading = false;
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
    },
    logoutRejected: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
    },
    resetState: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  loginPending,
  loginFulfilled,
  loginRejected,
  registerPending,
  registerFulfilled,
  registerRejected,
  logoutPending,
  logoutFulfilled,
  logoutRejected,
  logout,
  resetState,
} = authSlice.actions;

export default authSlice.reducer;
