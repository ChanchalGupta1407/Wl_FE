import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  gatingModal: {
    isOpen: false,
    neededTier: null,
    currentTier: null,
    message: '',
    venueId: null,
    gatingType: 'upgrade', // 'upgrade' or 'auth'
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openGatingModal: (state, action) => {
      state.gatingModal = {
        isOpen: true,
        neededTier: action.payload.neededTier,
        currentTier: action.payload.currentTier,
        message: action.payload.message || '',
        venueId: action.payload.venueId || null,
        gatingType: action.payload.gatingType || 'upgrade',
      };
    },
    closeGatingModal: (state) => {
      state.gatingModal.isOpen = false;
    },
  },
});

export const { openGatingModal, closeGatingModal } = uiSlice.actions;
export default uiSlice.reducer;
