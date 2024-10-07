import { configureStore } from "@reduxjs/toolkit";
import { reservationApi } from "./services/Restaurant Manager/Reservations/apiReservation";
import { tableApi } from "./services/Restaurant Manager/Tables/apiTables";

const store = configureStore({
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(reservationApi.middleware)
            .concat(tableApi.middleware),
    reducer: {
        [reservationApi.reducerPath]: reservationApi.reducer,
        [tableApi.reducerPath]: tableApi.reducer
    },
});

export default store;
