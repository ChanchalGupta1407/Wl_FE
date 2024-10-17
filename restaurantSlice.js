import { createSlice } from "@reduxjs/toolkit";

const restaurantSlice = createSlice({
  name: "restaurantData",
  initialState: {
    amenities: [],
    spaceTypes: [],
    user: {
      email: "",
      contact: "",
      restaurant_name: "",
      address: "",
      opening_time: "",
      closing_time: "",
      status: "Open",
      date: new Date().toISOString().split("T")[0],
      emailError: "",
      contactError: "",
      role: "restaurant-manager",
      newUser: true
    },
  },
  reducers: {
    addAmenities: (state, action) => {
      state.amenities = [...state.amenities, action.payload];
    },
    removeAmenity: (state, action) => {
      state.amenities = state.amenities.filter(
        (item) => item !== action.payload
      );
    },
    addSpace: (state, action) => {
      state.spaceTypes = [...state.spaceTypes, action.payload];
    },
    removeSpace: (state, action) => {
      state.spaceTypes = state.spaceTypes.filter(
        (item) => item !== action.payload
      );
    },
    addUserData: (state, action) => {
      const updatedData = Object.assign({}, state.user, action.payload);
      state.user = updatedData;
    }
  },
});

export default restaurantSlice.reducer;
export const { addAmenities, removeAmenity, addSpace, removeSpace, addUserData } =
  restaurantSlice.actions;
