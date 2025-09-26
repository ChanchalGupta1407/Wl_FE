import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import entitysReducer from './slices/entityAdminSlice';
import entityDataReducer from './slices/entityDataSlice';
import currentUserReducer from './slices/currentUserSlice';
import authReducer from './slices/authSlice';

import { api } from './services/api';
import { auditApi } from './services/auditApi';
import { adminEntityApi } from './services/apiAdminEntity';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], // We only want to persist the auth slice
};

const rootReducer = combineReducers({
  entities: entitysReducer,
  auth: authReducer,
  entityData: entityDataReducer,
  currentUserData: currentUserReducer,
  [api.reducerPath]: api.reducer,
  [auditApi.reducerPath]: auditApi.reducer,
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
    }).concat(api.middleware, auditApi.middleware, adminEntityApi.middleware),
});

export const persistor = persistStore(store);
export default store;
