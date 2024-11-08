import { createSlice } from "@reduxjs/toolkit";

const currentUserSlice = createSlice({
  name: "currentUserData",
  initialState: {
    currentUser: {},
  },
  reducers: {
    addCurrentUser: (state, action) => {
      const updatedData = Object.assign({}, state.currentUser, action.payload);
      state.currentUser = updatedData;
    },
    clearCurrentUser: (state) => {
      state.currentUser = {
        email: "",
        name: "",
        emailError: "",
        contactError: "",
        contact_no: ""
      };
    },
  },
});

export default currentUserSlice.reducer;
export const {addCurrentUser, clearCurrentUser} = currentUserSlice.actions;
