import { createSlice } from '@reduxjs/toolkit';
import { logout, resetState } from './authSlice';

const gatingModalInitialState = {
  isOpen: false,
  neededTier: null,
  currentTier: null,
  message: '',
  venueId: null,
  gatingType: 'upgrade', // 'upgrade' or 'auth'
};

const initialState = {
  gatingModal: { ...gatingModalInitialState },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openGatingModal: (state, action) => {
      state.gatingModal = {
        isOpen: true,
        neededTier: action.payload.neededTier || null,
        currentTier: action.payload.currentTier || null,
        message: action.payload.message || '',
        venueId: action.payload.venueId || null,
        gatingType: action.payload.gatingType || 'upgrade',
      };
    },
    closeGatingModal: (state) => {
      // Full reset, not just isOpen — prevents stale state from bleeding through
      state.gatingModal = { ...gatingModalInitialState };
    },
  },
  extraReducers: (builder) => {
    // Automatically close and reset the gating modal when the user logs out
    builder.addCase(logout, (state) => {
      state.gatingModal = { ...gatingModalInitialState };
    });
    builder.addCase(resetState, (state) => {
      state.gatingModal = { ...gatingModalInitialState };
    });
  },
});

export const { openGatingModal, closeGatingModal } = uiSlice.actions;
export default uiSlice.reducer;
