import { createSlice } from '@reduxjs/toolkit';

export const initialState = {
  isLoading: false,
  errorMessage: '',
  isBulkUploadOpen: false,
  isAdminBulkUpload: false,
  isBulkUploadOpenProject: false,
  logoUrl: null,
  isDirty: false,
};

const commonSlice = createSlice({
  name: 'common',
  initialState,
  reducers: {
    setIsLoading(state, action) {
      state.isLoading = action.payload;
    },
    setErrorMessage(state, action) {
      state.errorMessage = action.payload;
    },
    setIsBulkUploadOpen(state, action) {
      state.isBulkUploadOpen = action.payload;
    },
    setIsBulkUploadOpenProject(state, action) {
      state.isBulkUploadOpenProject = action.payload;
    },
    setIsAdminBulkUpload(state, action) {
      state.isAdminBulkUpload = action.payload;
    },
    setLogoUrl(state, action) {
      state.logoUrl = action.payload;
    },
    setIsDirty(state, action) {
      state.isDirty = action.payload;
    },
  },
});

export const {
  setIsLoading,
  setErrorMessage,
  setIsBulkUploadOpen,
  setIsAdminBulkUpload,
  setIsBulkUploadOpenProject,
  setLogoUrl,
  setIsDirty,
} = commonSlice.actions;

export default commonSlice.reducer;
