import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  spaceType: '',
  openNow: false,
  amenities: [],
  priceRange: '',
  nearby: false,
  selectedDate: '',
  selectedFrom: '',
  selectedTo: '',
  selectedCity: localStorage.getItem('wl_city') || 'Jaipur',
  workspaceCategory: '',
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
      state.amenities = state.amenities.filter((amenity) => amenity !== action.payload);
    },
    setPriceRange: (state, action) => {
      state.priceRange = action.payload;
    },
    setNearby: (state, action) => {
      state.nearby = action.payload;
    },
    setSelectedDate: (state, action) => {
      state.selectedDate = action.payload;
    },

    setSelectedFrom: (state, action) => {
      state.selectedFrom = action.payload;
    },

    setSelectedTo: (state, action) => {
      state.selectedTo = action.payload;
    },
    setSelectedCity: (state, action) => {
      state.selectedCity = action.payload;
      localStorage.setItem('wl_city', action.payload);
    },
    setWorkspaceCategory: (state, action) => {
      state.workspaceCategory = action.payload || '';
    },
    clearAllFilters: (state) => {
      const currentCity = state.selectedCity;
      Object.assign(state, initialState);
      state.selectedCity = currentCity;
    },
    setFilters: (state, action) => {
      Object.assign(state, action.payload);
    },
  },
});

export const {
  setSpaceType,
  setOpenNow,
  addAmenity,
  removeAmenity,
  setPriceRange,
  setNearby,
  setSelectedDate,
  setSelectedFrom,
  setSelectedTo,
  setSelectedCity,
  setWorkspaceCategory,
  clearAllFilters,
  setFilters,
} = workspaceFilterSlice.actions;

export default workspaceFilterSlice.reducer;
