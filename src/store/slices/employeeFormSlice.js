import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  profileImage: '',
};

const employeeFormSlice = createSlice({
  name: 'employeeForm',
  initialState,
  reducers: {
    setProfileImage(state, action) {
      state.profileImage = action.payload || '';
    },
    clearProfileImage(state) {
      state.profileImage = '';
    },
  },
});

export const { setProfileImage, clearProfileImage } = employeeFormSlice.actions;
export default employeeFormSlice.reducer;
