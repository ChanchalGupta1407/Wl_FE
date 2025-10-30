import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  spaceType: '',
  openNow: false,
  amenities: [],
  priceRange: '',
};

const workspaceFilterSlice = createSlice({
  name: 'workspaceFilter',
  initialState,
  reducers: {
    setSpaceType: (state, action) => {
      state.spaceType = action.payload;
    },
    setOpenNow: (state, action) => {
      state.openNow = action.payload;
    },
    addAmenity: (state, action) => {
      state.amenities.push(action.payload);
    },
    removeAmenity: (state, action) => {
      state.amenities = state.amenities.filter(
        (amenity) => amenity !== action.payload
      );
    },
    setPriceRange: (state, action) => {
      state.priceRange = action.payload;
    },
    clearAllFilters: (state) => {
      Object.assign(state, initialState);
    },
    setFilters: (state, action) => {
      Object.assign(state, action.payload);
    },
  },
});

export const { setSpaceType, setOpenNow, addAmenity, removeAmenity, setPriceRange, clearAllFilters, setFilters } = workspaceFilterSlice.actions;

export default workspaceFilterSlice.reducer;
