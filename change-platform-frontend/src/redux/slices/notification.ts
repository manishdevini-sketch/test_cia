// components
import { NotificationAlert, SIZES } from 'src/stories/components/Notification';

// redux
import { PayloadAction, createSlice } from '@reduxjs/toolkit';

export type INotificationState = {
  key: string;
  title: string;
  state: NotificationAlert;
  description?: string;
  size?: SIZES;
  hasCloseIcon?: boolean;
  hasButton?: boolean;
  buttonText?: string;
  onClose?: () => void;
  show?: boolean;
  timeout?: number;
};

const initialNotificationState: INotificationState = {
  key: '',
  title: '',
  description: '',
  state: NotificationAlert.INFO,
  size: SIZES.MEDIUM,
  hasCloseIcon: true,
  hasButton: false,
  buttonText: '',
  show: false,
  timeout: 0,
  onClose: () => {},
};

const initialState = {
  notificationData: [initialNotificationState],
};

// Define default configs to avoid re-defining in all instances
const DEFAULT_CONFIG = { hasCloseIcon: true, show: true, timeout: 30000 };

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<INotificationState>) => {
      state.notificationData.push({ ...DEFAULT_CONFIG, ...action.payload });
    },

    removeNotification: (state, action: PayloadAction<string>) => {
      state.notificationData = state.notificationData.filter(
        (notification) => notification.key !== action.payload
      );
    },

    removeAllNotifications: (state) => {
      state.notificationData = [initialNotificationState];
    },
  },
});

export const { removeNotification, addNotification, removeAllNotifications } =
  notificationSlice.actions;

export default notificationSlice.reducer;
