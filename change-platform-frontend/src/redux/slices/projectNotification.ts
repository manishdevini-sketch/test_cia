import { createSlice } from '@reduxjs/toolkit';
import { NotificationStatus } from 'src/validator/notification';

const initialState = {
  projectNotification: {} as NotificationStatus,
  topic: '',
  isErrorProjectNotification: false,
  isOpenDetails: false,
  isOpenBanner: true,
  timeRemaining: 0,
  currentPath: '',
};

const slice = createSlice({
  name: 'projectNotification',
  initialState,
  reducers: {
    setProjectNotification(state, action) {
      state.projectNotification = action.payload;
    },
    setIsErrorProjectNotification(state, action) {
      state.isErrorProjectNotification = action.payload;
    },
    setTopic(state, action) {
      state.topic = action.payload;
    },
    setIsOpenDetails(state, action) {
      state.isOpenDetails = action.payload;
    },
    setIsOpenBanner(state, action) {
      state.isOpenBanner = action.payload;
    },
    setTimeRemaining(state, action) {
      state.timeRemaining = action.payload;
    },
    setCurrentPath(state, action) {
      state.currentPath = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  setProjectNotification,
  setTopic,
  setIsErrorProjectNotification,
  setIsOpenDetails,
  setIsOpenBanner,
  setTimeRemaining,
  setCurrentPath,
} = slice.actions;
