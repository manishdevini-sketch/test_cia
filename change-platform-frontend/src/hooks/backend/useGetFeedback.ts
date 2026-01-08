'use client';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import { FeedBackData, feedbackSchema } from 'src/validator/feedback';

// redux
import { setErrorFeedback, setFeedback } from 'src/redux/slices/feedback';
import { useDispatch } from 'react-redux';

// fallback
import { fallbackFeedback } from 'src/fallback/cmp/feedback';

// hooks
import useAuth from 'src/hooks/useAuth';

// notistack
import { useSnackbar } from 'notistack';
// react
import { useState } from 'react';

const useGetFeedback = () => {
  const { clientInfo } = useAuth();
  const dispatch = useDispatch();
  const userInfoUId = clientInfo?.userInfoUId;
  const { enqueueSnackbar } = useSnackbar();
  const [submitModel, setSubmitModel] = useState<boolean>(false);
  const handleFeedbackParseError = (error) => {
    setErrorFeedback(
      dispatch(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    setFeedback(fallbackFeedback);
  };

  const getFeedbackData = async (): Promise<FeedBackData | null> => {
    if (!userInfoUId) {
      return null;
    }
    try {
      const response = await fetcher(`admin/v1/get-user-feedback?userinfoId=${userInfoUId}`);
      handleSuccessfulApiResponse(
        response.data,
        setFeedback,
        feedbackSchema,
        handleFeedbackParseError,
        dispatch
      );
      setSubmitModel(true);
      return response.data;
    } catch (error) {
      dispatch(setErrorFeedback(error?.message?.toString() || 'Fetching failed'));
      dispatch(setFeedback(fallbackFeedback));
      enqueueSnackbar('Feedback submission failed. Please try again later.', { variant: 'error' });
      setSubmitModel(false);
      return null;
    }
  };

  return {
    getFeedbackData,
    submitModel,
  };
};

export default useGetFeedback;
