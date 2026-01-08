'use client';

// @mui
import { Box, useTheme } from '@mui/material';

// redux
import { useDispatch } from 'react-redux';
import { removeNotification } from 'src/redux/slices/notification';

// hooks
import useNotification from 'src/hooks/useNotification';

// components
import { Notification } from 'src/stories/components/Notification/Notification';

export const NotificationRender = () => {
  const theme = useTheme();
  const { notificationData } = useNotification();
  const dispatch = useDispatch();

  const handleNotificationClose = (key: string) => {
    if (key) {
      dispatch(removeNotification(key));
    }
  };

  return (
    <Box>
      {notificationData?.map((notification) => (
        <Notification
          {...notification}
          key={notification.key}
          onClose={() => notification.key && handleNotificationClose(notification.key)}
          show={Boolean(notification.title)}
          sx={{ borderRadius: 0, marginTop: theme.spacing(2) }}
        />
      ))}
    </Box>
  );
};
