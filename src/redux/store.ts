import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { storage } from '../hooks/useMMKVStorage';
import { persistReducer, persistStore, PURGE, FLUSH, REHYDRATE, PAUSE, PERSIST, REGISTER } from 'redux-persist';
import { setupListeners } from '@reduxjs/toolkit/query';
import authSlice from './slices/authSlice';
import commonSlice from './slices/common.slice';
import { authApi } from './apis/auth.api';
import { onboardingApi } from './apis/onboarding.api';
import { productApi } from './apis/product.api';
import { sellerApi } from './apis/seller.api';
import { complaintApi } from './apis/complaint.api';

// Enhanced Redux storage adapter for MMKV
const reduxStorage = {
  setItem: (key: string, value: string) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: (key: string) => {
    const value = storage.getString(key);
    return Promise.resolve(value ?? null);
  },
  removeItem: (key: string) => {
    storage.delete(key);
    return Promise.resolve();
  },
  getAllKeys: () => {
    const keys = storage.getAllKeys();
    return Promise.resolve(keys);
  }
};

// Persist config for leads slice
const leadsPersistConfig = {
  key: 'leads',
  storage: reduxStorage,
  blacklist: ['lastPageLoaded']
};

// Persist config for API cache
const apiPersistConfig = {
  key: 'api',
  storage: reduxStorage,
  blacklist: ['mutations', 'provided', 'subscriptions', 'config']
};

// Root persist config
const rootPersistConfig = {
  key: 'root',
  storage: reduxStorage,
  blacklist: [authApi.reducerPath, onboardingApi.reducerPath, productApi.reducerPath, sellerApi.reducerPath, complaintApi.reducerPath, 'common'], // Exclude APIs and common from root persist
  version: 1, // Version helps with migrations
  migrate: (state: any) => {
    // Migration logic if needed
    return Promise.resolve(state);
  }
};

// Base app reducer
const appReducer = combineReducers({
    auth: authSlice,
    common: commonSlice,
    [authApi.reducerPath]: authApi.reducer,
    [onboardingApi.reducerPath]: onboardingApi.reducer,
    [productApi.reducerPath]: productApi.reducer,
    [sellerApi.reducerPath]: sellerApi.reducer,
    [complaintApi.reducerPath]: complaintApi.reducer
});

// Root reducer with reset capability
const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: any) => {
  if (action.type === 'RESET_APP') {
    // Clear MMKV storage for all redux-persist keys
    const persistKeys = [
      rootPersistConfig.key,
      leadsPersistConfig.key,
      apiPersistConfig.key
    ];
    
    persistKeys.forEach(key => reduxStorage.removeItem(`persist:${key}`));

    // Return initial state
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

const persistedReducer = persistReducer(rootPersistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER]
      }
    }).concat(authApi.middleware, onboardingApi.middleware, productApi.middleware, sellerApi.middleware, complaintApi.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store, null, () => {
  // Optional callback after rehydration completes
});

// Enable refetch behaviors
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;