import { configureStore } from "@reduxjs/toolkit";
import entitysReducer from './features/AdminPortal/Audit/EntityAdminSlice';
import entityDataReducer from "./services/EntityManager/Entity/entitySlice";
import currentUserReducer from "./services/Current User/currentUserSlice";
import authReducer from "./services/EntityManager/auth/authSlice";

import { api } from "@/services/api";

const store = configureStore({
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(api.middleware),

    reducer: {
        entities: entitysReducer,
        auth: authReducer,
        entityData: entityDataReducer,
        currentUserData: currentUserReducer,
        [api.reducerPath]: api.reducer,
    },
});

export default store;