import { createSlice } from "@reduxjs/toolkit";

const restaurantSlice = createSlice({
  name: "restaurantData",
  initialState: {
    amenities: [],
    spaceTypes: [],
    user: {
      email: "",
      name: "",
      address: "",
      opening_time: "",
      closing_time: "",
      status: "",
      date: new Date().toISOString().split("T")[0],
      emailError: "",
      contactError: "",
      role: "restaurant-manager",
      newUser: "true",
      images: [],
    },
  },
  reducers: {
    addAmenity: (state, action) => {
      state.amenities = [...state.amenities, action.payload];
    },
    addAmenities: (state, action) => {
      state.amenities = action.payload;
    },
    removeAmenity: (state, action) => {
      state.amenities = state.amenities.filter(
        (item) => item._id !== action.payload._id
      );
    },
    addSpace: (state, action) => {
      state.spaceTypes = [...state.spaceTypes, action.payload];
    },
    addAllSpaces: (state, action) => {
      state.spaceTypes = action.payload;
    },
    removeSpace: (state, action) => {
      state.spaceTypes = state.spaceTypes.filter(
        (item) => item._id !== action.payload._id
      );
    },
    addUserData: (state, action) => {
      const updatedData = Object.assign({}, state.user, action.payload);
      state.user = updatedData;
    },
    addUserImages: (state, action) => {
      state.user.images = [...state.user.images, action.payload];
    },
    removeUserImage: (state, action) => {
      console.log("remove clicked");
      console.log("image url >>> ", action.payload);

      state.user.images = state.user.images.filter(
        (item) => item !== action.payload
      );
    },
  },
});

export default restaurantSlice.reducer;
export const {
  addAmenity,
  addAmenities,
  removeAmenity,
  addSpace,
  addAllSpaces,
  removeSpace,
  addUserData,
  addUserImages,
  removeUserImage,
} = restaurantSlice.actions;
