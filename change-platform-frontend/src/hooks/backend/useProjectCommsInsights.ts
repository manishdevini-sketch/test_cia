'use client';

// packages
import useSWR from 'swr';

// redux
import { TRootState } from 'src/redux/rootReducer';
import { useSelector, useDispatch } from 'react-redux';
import {
  setCommsInsightsCompleted,
  setCommsInsightsDelayed,
  setCommsInsightsUpcoming,
  setErrorCommsInsightsUpcoming,
  setErrorCommsInsightsCompleted,
  setErrorCommsInsightsDelayed,
} from 'src/redux/slices/communication';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

import { CommsInsight, CommsInsightSchema } from 'src/validator/communications/commsInsight';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

interface useProjectCommsInsightsArgs {
  communicationId?: string;
  category?: string;
  period?: string;
}

const useProjectCommsInsights = (projectId: string, args?: useProjectCommsInsightsArgs) => {
  const {
    commsInsights,
    commsInsightsDelayed,
    commsInsightsCompleted,
    commsInsightsUpcoming,
    errorCommsInsights,
    errorCommsInsightsDelayed,
    errorCommsInsightsUpcoming,
    errorCommsInsightsCompleted,
  } = useSelector((state: TRootState) => state.communication);
  const dispatch = useDispatch();

  // CommsInsights - Comms
  const getSetFunction = (label) => {
    switch (label) {
      case 'delayed':
        return setCommsInsightsDelayed;
      case 'upcoming':
        return setCommsInsightsUpcoming;
      case 'completed':
        return setCommsInsightsCompleted;
      default:
        return null;
    }
  };

  const getErrorFunction = (label, error) => {
    switch (label) {
      case 'delayed':
        return setErrorCommsInsightsDelayed(error);
      case 'upcoming':
        return setErrorCommsInsightsUpcoming(error);
      case 'completed':
        return setErrorCommsInsightsCompleted(error);
      default:
        return { type: 'UNKNOWN_ERROR', payload: error };
    }
  };

  const handleCommsInsightsParseError = (error) => {
    dispatch(
      getErrorFunction(
        args?.category,
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
  };
  const {
    mutate: mutateCommsInsights,
    isLoading: isLoadingCommsInsights,
    isValidating: isValidatingCommsInsights,
  } = useSWR(
    projectId && args?.category && args?.period
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v4/insights?id=${projectId}&level=PROJECT&type=communication&category=${args?.category}&period=${args?.period}`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: CommsInsight }) =>
        handleSuccessfulApiResponse(
          res.data,
          getSetFunction(args?.category),
          CommsInsightSchema,
          handleCommsInsightsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(getErrorFunction(args?.category, res?.error?.toString() || 'Fetching failed'));
      },
    }
  );

  return {
    // Loading states
    isLoadingCommsInsights,

    // Validating states
    isValidatingCommsInsights,

    // Error states
    errorCommsInsights,
    errorCommsInsightsCompleted,
    errorCommsInsightsDelayed,
    errorCommsInsightsUpcoming,

    // Response data
    commsInsights,
    commsInsightsDelayed,
    commsInsightsUpcoming,
    commsInsightsCompleted,

    // mutation

    mutateCommsInsights,
  };
};

export default useProjectCommsInsights;
