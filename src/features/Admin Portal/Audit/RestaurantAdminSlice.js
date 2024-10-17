import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  restaurants: [
    {
      id: 123456789,
      name: "Cafe Aroma",
      location: "Mumbai, Andheri",
      owner: "John Doe",
      contact: "john@example.com",
      phone: "1234567890",
      submissionDate: "2024-09-20",
      status: "Pending",
      active: true,
    },
    {
      id: 123456788,
      name: "Bistro Delight",
      location: "Pune, Shivaji Nagar",
      owner: "Jane Smith",
      contact: "jane@example.com",
      phone: "9876543210",
      submissionDate: "2024-09-19",
      status: "Pending",
      active: true,
    },
    {
      id: 123456787,
      name: "The Coffee House",
      location: "Bengaluru, Whitefield",
      owner: "Alice Johnson",
      contact: "alice@example.com",
      phone: "4561237890",
      submissionDate: "2024-09-18",
      status: "Pending",
      active: false,
    },
    {
      id: 123456786,
      name: "Spice Villa",
      location: "Delhi, Connaught Place",
      owner: "Rajesh Kumar",
      contact: "rajesh@example.com",
      phone: "3216549870",
      submissionDate: "2024-09-17",
      status: "Pending",
      active: false,
    },
  ],
  approvedRestaurants: [],
  rejectedRestaurants: [],
  searchValue: "",
};

const restaurantSlice = createSlice({
  name: "restaurants",
  initialState,
  reducers: {
    approveRestaurant: (state, action) => {
      const restaurant = state.restaurants.find(
        (resto) => resto.id === action.payload
      );
      if (restaurant) {
        restaurant.status === "Approved";
        state.approvedRestaurants.push(restaurant);
        const filterRestaurant = state.restaurants.filter(
          (resto) => resto.id !== action.payload
        );
        state.restaurants = filterRestaurant;
      }
    },
    rejectRestaurant: (state, action) => {
      const restaurant = state.restaurants.find(
        (resto) => resto.id === action.payload
      );
      if (restaurant) {
        restaurant.status = "Rejected";
        state.rejectedRestaurants.push(restaurant);
      }
    },
    setSearchValue: (state, action) => {
      state.searchValue = action.payload;
    },

    setStatusRestaurant: (state, action) => {
     const result =  state.approvedRestaurants.map(
          (resto) => resto.id === action.payload ? {...resto, active: !resto.active}: resto);
          state.approvedRestaurants = result;
    },
  },
});

export const {
  approveRestaurant,
  rejectRestaurant,
  setSearchValue,
  setStatusRestaurant,
} = restaurantSlice.actions;
export default restaurantSlice.reducer;
