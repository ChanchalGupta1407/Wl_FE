// store/slices/bookingSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  redirectIntent: null,
  postLoginBooking: null,
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setRedirectIntent: (state, action) => {
      state.redirectIntent = action.payload;
    },
    clearRedirectIntent: (state) => {
      state.redirectIntent = null;
    },
    setPostLoginBooking: (state, action) => {
      state.postLoginBooking = action.payload;
    },
    clearPostLoginBooking: (state) => {
      state.postLoginBooking = null;
    },
  },
});

export const {
  setRedirectIntent,
  clearRedirectIntent,
  setPostLoginBooking,
  clearPostLoginBooking,
} = bookingSlice.actions;

export default bookingSlice.reducer;
