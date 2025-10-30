import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import entitysReducer from './slices/entityAdminSlice';
import currentUserReducer from './slices/currentUserSlice';
import authReducer from './slices/authSlice';
import bookingReducer from './slices/bookingSlice';
import chatReducer from './slices/chatSlice'; // Import chatReducer
import notificationReducer from './slices/notificationSlice';
import workspaceFilterReducer from './slices/workspaceFilterSlice';
import employeeFormReducer from './slices/employeeFormSlice';

import { api } from './services/api';
import { entityManagerApi } from './services/entityManagerApi';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth', 'currentUserData', 'workspaceFilter','employeeForm'], // Persist both auth and currentUserData
};

const rootReducer = combineReducers({
  entities: entitysReducer,
  auth: authReducer,
  booking: bookingReducer,
  currentUserData: currentUserReducer,
  chat: chatReducer, // Add chatReducer
  notifications: notificationReducer, // Add notificationReducer
  workspaceFilter: workspaceFilterReducer, // Add workspaceFilterReducer
  employeeForm: employeeFormReducer,
  [api.reducerPath]: api.reducer,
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
    }).concat(api.middleware),
});

export const persistor = persistStore(store);
export default store;
