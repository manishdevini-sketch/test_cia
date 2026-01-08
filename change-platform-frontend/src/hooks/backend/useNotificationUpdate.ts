'use client';

// next
import { usePathname } from 'next/navigation';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setErrorMessage } from 'src/redux/slices/common';
import { setMessage } from 'src/redux/slices/notificationUpdate';

// utils
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { postFetcher } from 'src/utils/postFetcher';

// swr
import useSWR from 'swr';

// config
import config from '@/config';

// route
import { PATH_API } from 'src/routes/paths';

// validator
import {
  NotificationStatus,
  NotificationUpdate,
  NotificationUpdateSchema,
} from 'src/validator/notification';

// types
import { STATUS } from 'src/layouts/global';

const useProjectNotification = (
  projectNotification: NotificationStatus,
  fileProcessingDetailId?: string,
  projectId?: string,
  topic?: string
) => {
  const pathname = usePathname();

  const dispatch = useDispatch();

  const { message, errorMessage } = useSelector((state: TRootState) => state.notificationUpdate);

  const handleNotificationUpdateError = (error) => {
    dispatch(setErrorMessage(error?.message.toString() || 'Validation failed'));
    dispatch(setMessage(''));
  };

  const notificationRequestBody = {
    fileProcessingDetailId,
    projectId,
    topic,
  };

  const shouldFetchApi = pathname?.includes(projectId ?? '');

  const notificationUpdateApi = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/notification-update`;
  const { isLoading: isLoadingNotificationUpdate, isValidating: isValidatingNotificationUpdate } =
    useSWR(
      shouldFetchApi &&
        fileProcessingDetailId &&
        projectId &&
        topic &&
        (projectNotification?.status === STATUS.SUCCESS ||
          projectNotification?.status === STATUS.FAILED)
        ? { url: notificationUpdateApi, requestBody: { ...notificationRequestBody } }
        : null,
      ({ url, requestBody }) => postFetcher(url, requestBody),
      {
        revalidateOnFocus: false,
        onSuccess: (res: { success: boolean; data: NotificationUpdate }) => {
          handleSuccessfulApiResponse(
            res.data,
            setMessage,
            NotificationUpdateSchema,
            handleNotificationUpdateError,
            dispatch
          );
        },
        onError: (res: { success: boolean; error: string }) => {
          dispatch(setErrorMessage(res?.error?.toString() || 'Fetching failed'));
          dispatch(setMessage(''));
        },
      }
    );

  return {
    message,
    errorMessage,
    isLoadingNotificationUpdate,
    isValidatingNotificationUpdate,
  };
};

export default useProjectNotification;
