import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice.js';
import companiesReducer from './companiesSlice.js';

const store = configureStore({
  reducer: {
    auth: authReducer,
    companies: companiesReducer,
  },
});

export default store;
