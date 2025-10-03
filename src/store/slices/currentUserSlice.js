import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentUser: {},
  role: '',
};
const currentUserSlice = createSlice({
  name: 'currentUserData',
  initialState,
  reducers: {
    addCurrentUser: (state, action) => {
      const updatedData = Object.assign({}, state.currentUser, action.payload);
      state.currentUser = updatedData;
    },
    clearCurrentUser: (state) => {
      state.currentUser = {
        email: '',
        name: '',
        emailError: '',
        contactError: '',
        contact_no: '',
      };
      state.role = ''; 
    },
    addRole: (state, action) => {
      state.role = action.payload; 
    },
    removeRole: (state) => {
      state.role = '';
    },
    resetState: () => initialState,
  },
});

export const { resetState } = currentUserSlice.actions;
export default currentUserSlice.reducer;
export const { addCurrentUser, clearCurrentUser, addRole, removeRole } = currentUserSlice.actions;
