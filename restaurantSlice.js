import { createSlice } from "@reduxjs/toolkit";

const restaurantSlice = createSlice({
  name: "restaurantData",
  initialState: {
    amenities: [],
    spaceTypes: [],
    user: {},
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
  },
});

export default restaurantSlice.reducer;
export const { addAmenities, removeAmenity, addSpace, removeSpace } =
  restaurantSlice.actions;
