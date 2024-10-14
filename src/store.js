import { configureStore } from "@reduxjs/toolkit";
import { reservationApi } from "./services/Restaurant Manager/Reservations/apiReservation";
import { tableApi } from "./services/Restaurant Manager/Tables/apiTables";
import { feedbackApi } from "./services/Restaurant Manager/Feedbacks/apiFeedback";

const store = configureStore({
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(reservationApi.middleware)
            .concat(tableApi.middleware)
            .concat(feedbackApi.middleware),

    reducer: {
        [reservationApi.reducerPath]: reservationApi.reducer,
        [tableApi.reducerPath]: tableApi.reducer,
        [feedbackApi.reducerPath]: feedbackApi.reducer,
    },
});

export default store;
