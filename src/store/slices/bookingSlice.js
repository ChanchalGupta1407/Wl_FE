// store/slices/bookingSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  redirectIntent: null,
  postLoginBooking: null,
  pendingFoodOrderBooking: null, // { bookingId, entityId }
  bookingDraft: null, // { formData, step, workspace }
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
    setPendingFoodOrderBooking: (state, action) => {
      state.pendingFoodOrderBooking = action.payload;
    },
    clearPendingFoodOrderBooking: (state) => {
      state.pendingFoodOrderBooking = null;
    },
    setBookingDraft: (state, action) => {
      state.bookingDraft = action.payload;
    },
    clearBookingDraft: (state) => {
      state.bookingDraft = null;
    },
  },
});

export const {
  setRedirectIntent,
  clearRedirectIntent,
  setPostLoginBooking,
  clearPostLoginBooking,
  setPendingFoodOrderBooking,
  clearPendingFoodOrderBooking,
  setBookingDraft,
  clearBookingDraft,
} = bookingSlice.actions;

export default bookingSlice.reducer;
