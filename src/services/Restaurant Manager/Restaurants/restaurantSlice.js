import { createSlice } from "@reduxjs/toolkit";
const initialState= {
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
    images: [],
  },
  role: "",
};
const restaurantSlice = createSlice({
  name: "restaurantData",
  initialState,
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
    clearUserData: (state) => {
      state.user = {
        email: "",
        name: "",
        address: "",
        opening_time: "",
        closing_time: "",
        status: "",
        date: new Date().toISOString().split("T")[0],
        emailError: "",
        contactError: "",
        images: [],
      };
      state.role = "";
    },
    addUserImages: (state, action) => {
      state.user.images = [...state.user.images, action.payload];
    },
    removeUserImage: (state, action) => {
      state.user.images = state.user.images.filter(
        (item) => item !== action.payload
      );
    },
    addRole: (state, action) => {
      state.role = action.payload;
    },
    removeRole: (state, action) => {
      state.role = "";
    },
    clearAllAmenities: (state) => {
      state.amenities = [];
    },
    clearAllSpaceTypes: (state) => {
      state.spaceTypes = [];
    },
    resetState: () => initialState,
  },
});
export const { resetState } = restaurantSlice.actions;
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
  addRole,
  removeRole,
  clearUserData,
  clearAllAmenities,
  clearAllSpaceTypes
} = restaurantSlice.actions;
