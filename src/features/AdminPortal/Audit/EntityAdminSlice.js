import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  entities: [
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
  approvedEntitys: [],
  rejectedEntitys: [],
  searchValue: "",
};

const entitySlice = createSlice({
  name: "entities",
  initialState,
  reducers: {
    approveEntity: (state, action) => {
      const entity = state.entities.find(
        (resto) => resto.id === action.payload
      );
      if (entity) {
        entity.status === "Approved";
        state.approvedEntitys.push(entity);
        const filterEntity = state.entities.filter(
          (resto) => resto.id !== action.payload
        );
        state.entities = filterEntity;
      }
    },
    rejectEntity: (state, action) => {
      const entity = state.entities.find(
        (resto) => resto.id === action.payload
      );
      if (entity) {
        entity.status = "Rejected";
        state.rejectedEntitys.push(entity);
      }
    },
    setSearchValue: (state, action) => {
      state.searchValue = action.payload;
    },

    setStatusEntity: (state, action) => {
     const result =  state.approvedEntitys.map(
          (resto) => resto.id === action.payload ? {...resto, active: !resto.active}: resto);
          state.approvedEntitys = result;
    },
  },
});

export const {
  approveEntity,
  rejectEntity,
  setSearchValue,
  setStatusEntity,
} = entitySlice.actions;
export default entitySlice.reducer;
