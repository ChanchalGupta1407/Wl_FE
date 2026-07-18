import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import createWebStorage from 'redux-persist/lib/storage/createWebStorage';

const createNoopStorage = () => ({
  getItem: () => Promise.resolve(null),
  setItem: () => Promise.resolve(),
  removeItem: () => Promise.resolve(),
});

const storage = (() => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem('__persist_test__', '1');
      localStorage.removeItem('__persist_test__');
      return createWebStorage('local');
    }
  } catch (e) {
    // localStorage not available (private browsing, quota exceeded)
  }
  return createNoopStorage();
})();
import entitysReducer from './slices/entityAdminSlice';
import currentUserReducer from './slices/currentUserSlice';
import authReducer, { logout } from './slices/authSlice';
import bookingReducer from './slices/bookingSlice';
import chatReducer from './slices/chatSlice'; // Import chatReducer
import notificationReducer from './slices/notificationSlice';
import workspaceFilterReducer from './slices/workspaceFilterSlice';
import employeeFormReducer from './slices/employeeFormSlice';
import foodOrderReducer from './slices/foodOrderSlice';
import uiReducer from './slices/uiSlice';

import { api } from './services/api';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth', 'currentUserData', 'workspaceFilter', 'employeeForm', 'foodOrder'],
};

const appReducer = combineReducers({
  entities: entitysReducer,
  auth: authReducer,
  booking: bookingReducer,
  currentUserData: currentUserReducer,
  chat: chatReducer, // Add chatReducer
  notifications: notificationReducer, // Add notificationReducer
  workspaceFilter: workspaceFilterReducer, // Add workspaceFilterReducer
  employeeForm: employeeFormReducer,
  foodOrder: foodOrderReducer,
  ui: uiReducer,
  [api.reducerPath]: api.reducer,
});

const rootReducer = (state, action) => {
  if (action.type === logout.type) {
    // eslint-disable-next-line no-param-reassign
    state = undefined;
  }
  return appReducer(state, action);
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(api.middleware),
});

export const persistor = persistStore(store);
export default store;
