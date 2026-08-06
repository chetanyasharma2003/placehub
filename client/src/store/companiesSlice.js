import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  companies: [],
  currentCompany: null,
  upcomingDrives: [],
  loading: false,
  error: null,
  filters: {
    search: '',
    industry: '',
    hiringStatus: '',
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  },
};

const companiesSlice = createSlice({
  name: 'companies',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setCompanies: (state, action) => {
      state.companies = action.payload.data;
      state.pagination = action.payload.meta;
      state.loading = false;
      state.error = null;
    },
    setCurrentCompany: (state, action) => {
      state.currentCompany = action.payload;
      state.loading = false;
    },
    setUpcomingDrives: (state, action) => {
      state.upcomingDrives = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = action.payload;
    },
    resetFilters: (state) => {
      state.filters = { search: '', industry: '', hiringStatus: '' };
    },
  },
});

export const {
  setLoading,
  setError,
  setCompanies,
  setCurrentCompany,
  setUpcomingDrives,
  setFilters,
  resetFilters,
} = companiesSlice.actions;

export default companiesSlice.reducer;
