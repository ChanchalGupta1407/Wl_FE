import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import entitysReducer from './slices/entityAdminSlice';
import currentUserReducer from './slices/currentUserSlice';
import authReducer from './slices/authSlice';
import bookingReducer from './slices/bookingSlice';

import { api } from './services/api';
import { adminEntityApi } from './services/apiAdminEntity';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth', 'currentUserData'], // Persist both auth and currentUserData
};

const rootReducer = combineReducers({
  entities: entitysReducer,
  auth: authReducer,
  booking: bookingReducer,
  currentUserData: currentUserReducer,
  [api.reducerPath]: api.reducer,
  [adminEntityApi.reducerPath]: adminEntityApi.reducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['persist/PERSIST'],
      },
    }).concat(api.middleware, adminEntityApi.middleware),
});

export const persistor = persistStore(store);
export default store;
