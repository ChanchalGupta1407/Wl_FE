import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../../axiosConfig";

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

// Async thunk for login
export const login = createAsyncThunk("auth/login", async (credentials, {rejectWithValue}) => {
  try {
    const response = await axios.post("auth/login", credentials, { withCredentials: true });
    return response?.data;
  } catch (err) {
    if (!err.response) {
      throw err
    }

    return rejectWithValue(err.response?.data);
  }
});

// export const login = createAsyncThunk("auth/login", async (credentials, thunkAPI) => {
//   try {
//     const response = await axios.post("auth/login", credentials, { withCredentials: true });
//     return response.data;
//   } catch (error) {
//     return thunkAPI.rejectWithValue(error.response.data);
//   }
// });

// Async thunk for register
export const register = createAsyncThunk("auth/register", async (registrationData, {rejectWithValue}) => {
  try {
    const response = await axios.post("auth/register", registrationData);
    return response?.data;
  } catch (err) {
    if (!err.response) {
      throw err
    }

    return rejectWithValue(err.response.data);
  }
});

// Async thunk for logout
export const logoutAsync = createAsyncThunk("auth/logout", async (_, thunkAPI) => {
  try {
    await axios.post("logout", {}, { withCredentials: true }); // Call logout API
    return true; // Success
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response.data);
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      // state.token = null;
      // state.isAuthenticated = false;
      clearAuthFromLocalStorage();
    },
    loadAuthFromStorage: (state) => {
      const storedAuth = JSON.parse(localStorage.getItem("auth"));
      if (storedAuth) {
        state.user = storedAuth.user;
        // state.token = storedAuth.token;
        // state.isAuthenticated = storedAuth.isAuthenticated;
      }
    },
    clearAuthDataFromStorage: (state) => {
      state.user = {};
        // state.token = {};
        // state.isAuthenticated = {};
    },
    resetState: (state) => {
    state.user = null;
    state.token = null;
    state.isAuthenticated = false;
    state.loading = false; // Reset loading
    state.error = null; // Reset error
    clearAuthFromLocalStorage();
  },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        // state.token = action.payload.token;
        // state.isAuthenticated = true;
        saveAuthToLocalStorage({
          user: state.user,
          // token: state.token,
          // isAuthenticated: state.isAuthenticated,
        });
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(register.pending, (state, action) => {
        state.loading = true;
        state.error = action.payload;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        // state.token = action.payload.token;
        // state.isAuthenticated = true;
        saveAuthToLocalStorage({
          user: state.user,
          // token: state.token,
          // isAuthenticated: state.isAuthenticated,
        });
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logoutAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutAsync.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        clearAuthFromLocalStorage();
      })
      .addCase(logoutAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, loadAuthFromStorage, clearAuthDataFromStorage, resetState } = authSlice.actions;

export default authSlice.reducer;
