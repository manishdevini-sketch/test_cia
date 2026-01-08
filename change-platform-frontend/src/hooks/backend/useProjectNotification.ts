'use client';

// next
import { useParams, usePathname } from 'next/navigation';

// react
import { useEffect } from 'react';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setIsErrorProjectNotification,
  setIsOpenBanner,
  setProjectNotification,
  setTopic,
} from 'src/redux/slices/projectNotification';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// swr
import useSWR, { mutate } from 'swr';

// config
import config from '@/config';

// path
import { PATH_API } from 'src/routes/paths';

// validator
import { NotificationStatus, NotificationStatusSchema } from 'src/validator/notification';

// enums
import { SCREEN_WIDTHS, STATUS } from 'src/layouts/global';

// @mui
import { useTheme } from '@mui/material';

const useProjectNotification = () => {
  const params = useParams();
  const dispatch = useDispatch();
  const { projectNotification, topic, isErrorProjectNotification, isOpenDetails } = useSelector(
    (state: TRootState) => state.projectNotification
  );

  const theme = useTheme();

  const breakpointStyle = {
    mx: 'auto',
    [theme.breakpoints.up('lg')]: {
      width: SCREEN_WIDTHS.XL,
    },
    [theme.breakpoints.down('lg')]: {
      width: SCREEN_WIDTHS.MD,
    },
    [theme.breakpoints.only('lg')]: {
      width: SCREEN_WIDTHS.LG,
    },
  };

  const projectId = typeof params?.projectId !== undefined ? (params?.projectId as string) : '';

  const pathname = usePathname();

  useEffect(() => {
    if (!pathname?.includes(projectId)) {
      dispatch(setProjectNotification({}));
    }
  }, [pathname]);

  const notificationStatusKey =
    projectId && pathname?.includes(projectId)
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/notification-status?projectId=${projectId}`
      : null;

  const handleProjectNotiticationParseError = (error) => {
    dispatch(
      setIsErrorProjectNotification(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setProjectNotification({}));
  };
  const {
    mutate: mutateProjectNotification,
    isLoading: isLoadingProjectNotification,
    isValidating: isValidatingProjectNotification,
  } = useSWR(notificationStatusKey, fetcher, {
    revalidateOnFocus: false,
    onSuccess: (res: { success: boolean; data: NotificationStatus }) =>
      handleSuccessfulApiResponse(
        res.data,
        setProjectNotification,
        NotificationStatusSchema,
        handleProjectNotiticationParseError,
        dispatch
      ),
    onError: (res: { success: boolean; error: string }) => {
      dispatch(setIsErrorProjectNotification(res?.error?.toString() || 'Fetching failed'));
      dispatch(setProjectNotification({}));
    },
  });

  useEffect(() => {
    dispatch(setTopic(projectNotification?.topic));
  }, [dispatch]);

  useEffect(() => {
    if (projectNotification?.status === STATUS.FAILED && isOpenDetails) {
      dispatch(setIsOpenBanner(false));
    }
  }, []);

  return {
    isLoadingProjectNotification,
    isValidatingProjectNotification,
    mutateProjectNotification,
    projectNotification,
    topic,
    isErrorProjectNotification,
    breakpointStyle,
  };
};

export default useProjectNotification;
