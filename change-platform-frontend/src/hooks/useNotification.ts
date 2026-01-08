'use client';

// react
import { useEffect } from 'react';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { INotificationState, removeNotification } from 'src/redux/slices/notification';

const useNotification = () => {
  const notificationData: INotificationState[] = useSelector(
    (state: TRootState) => state?.notification?.notificationData || []
  );

  const dispatch = useDispatch();

  useEffect(() => {
    notificationData?.forEach((notification) => {
      if (notification.timeout) {
        const timeoutId = setTimeout(() => {
          dispatch(removeNotification(notification.key));
        }, notification.timeout);
        return () => clearTimeout(timeoutId);
      }

      return () => {};
    });

    return () => {};
  }, [dispatch, notificationData]);

  return { notificationData };
};

export default useNotification;
