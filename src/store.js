import { configureStore } from "@reduxjs/toolkit";
import { reservationApi } from "./services/Reservations/apiReservation";
import restaurantsReducer from './features/Admin Portal/Audit/RestaurantAdminSlice';
 
const store = configureStore({
    middleware:(getDefaultMiddleware)=>
        getDefaultMiddleware().concat(reservationApi.middleware),
    reducer: {
        restaurants: restaurantsReducer,
        [reservationApi.reducerPath]: reservationApi.reducer,
    },
   
});
 
export default store;
