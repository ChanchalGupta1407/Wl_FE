import { configureStore } from "@reduxjs/toolkit";
import { reservationApi } from "./services/Reservations/apiReservation";
 
const store = configureStore({
    middleware:(getDefaultMiddleware)=>
        getDefaultMiddleware().concat(reservationApi.middleware),
    reducer: {
        [reservationApi.reducerPath]: reservationApi.reducer,
    },
   
});
 
export default store;
