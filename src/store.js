import { configureStore } from "@reduxjs/toolkit";
import { reservationApi } from "./services/Restaurant Manager/Reservations/apiReservation";
import { tableApi } from "./services/Restaurant Manager/Tables/apiTables";
import { feedbackApi } from "./services/Restaurant Manager/Feedbacks/apiFeedback";
import restaurantSlice from "../restaurantSlice";
import restaurantReducer from "../restaurantSlice";
import { restaurantApi } from "./services/Restaurant Manager/Restaurants/apiRestaurant";
import authReducer from "../src/services/Restaurant Manager/auth/authSlice";

const store = configureStore({
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(reservationApi.middleware)
            .concat(feedbackApi.middleware)
            .concat(restaurantApi.middleware)
            .concat(tableApi.middleware),

    reducer: {
        auth: authReducer,
        [reservationApi.reducerPath]: reservationApi.reducer,
        [tableApi.reducerPath]: tableApi.reducer,
        [feedbackApi.reducerPath]: feedbackApi.reducer,
        [restaurantApi.reducerPath]: restaurantApi.reducer,
        restaurantData: restaurantReducer,
    },
});

export default store;
