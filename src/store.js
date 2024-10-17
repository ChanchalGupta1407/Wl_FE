import { configureStore } from "@reduxjs/toolkit";
import { reservationApi } from "./services/Restaurant Manager/Reservations/apiReservation";
import { tableApi } from "./services/Restaurant Manager/Tables/apiTables";
import restaurantSlice from "../restaurantSlice";
import restaurantReducer from "../restaurantSlice";
import { restaurantApi } from "./services/Restaurant Manager/Restaurants/apiRestaurant";
import authReducer from "../src/services/Restaurant Manager/auth/authSlice";
import { amenityApi } from "./services/Restaurant Manager/amenity/apiAmenity";
import { spaceTypeApi } from "./services/spaceTypes/apiSpaceTypes";

const store = configureStore({
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(reservationApi.middleware)
            .concat(restaurantApi.middleware)
            .concat(tableApi.middleware)
            .concat(amenityApi.middleware)
            .concat(spaceTypeApi.middleware),

    reducer: {
        auth: authReducer,
        [reservationApi.reducerPath]: reservationApi.reducer,
        [restaurantApi.reducerPath]: restaurantApi.reducer,
        [tableApi.reducerPath]: tableApi.reducer,
        [amenityApi.reducerPath]: amenityApi.reducer,
        [spaceTypeApi.reducerPath] :spaceTypeApi.reducer,
        restaurantData: restaurantReducer,
    },
});

export default store;
