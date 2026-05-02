import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null, // always a string or null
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
      state.user = action.payload?.user || null;
      state.token = action.payload?.accessToken || action.payload?.token || null;
      state.refreshToken = action.payload?.refreshToken || null;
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
      state.user = action.payload?.user || null;
      state.token = action.payload?.token || null;
      state.isAuthenticated = true;
    },
    registerRejected: (state, action) => {
      state.loading = false;
      state.error = action.payload?.message || action.payload || 'Registration failed';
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
      state.error = action.payload?.message || action.payload || 'Logout failed';
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('auth');
      localStorage.removeItem('User_Data');
    },
    setAccessToken: (state, action) => {
      state.token = action.payload;
    },

    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },

    resetState: () => initialState,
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
  setAccessToken,
  updateUser,
  resetState,
} = authSlice.actions;

export default authSlice.reducer;
