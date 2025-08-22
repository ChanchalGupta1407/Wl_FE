import { createSlice } from "@reduxjs/toolkit";
import { authApiSlice } from "./authApiSlice";

// Helper to save auth state to localStorage
const saveAuthToLocalStorage = (auth) => {
  localStorage.setItem("auth", JSON.stringify(auth));
};

// Helper to clear auth state from localStorage
const clearAuthFromLocalStorage = () => {
  localStorage.removeItem("auth");
};

// Retrieve initial state from localStorage if available
const storedAuth = JSON.parse(localStorage.getItem("auth"));
const initialState = {
  user: storedAuth?.user || null,
  token: storedAuth?.token || null,
  isAuthenticated: !!storedAuth?.token,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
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
      state.isAuthenticated = true;
      saveAuthToLocalStorage({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      });
    },
    loginRejected: (state, action) => {
      state.loading = false;
      state.error = action.payload;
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
      saveAuthToLocalStorage({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      });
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
      state.isAuthenticated = false;
      clearAuthFromLocalStorage();
    },
    logoutRejected: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      clearAuthFromLocalStorage();
    },
    loadAuthFromStorage: (state) => {
      const storedAuth = JSON.parse(localStorage.getItem("auth"));
      if (storedAuth) {
        state.user = storedAuth.user;
        state.token = storedAuth.token;
        state.isAuthenticated = storedAuth.isAuthenticated;
      }
    },
    clearAuthDataFromStorage: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    },
    resetState: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      clearAuthFromLocalStorage();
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
  loadAuthFromStorage,
  clearAuthDataFromStorage,
  resetState,
} = authSlice.actions;

export default authSlice.reducer;
