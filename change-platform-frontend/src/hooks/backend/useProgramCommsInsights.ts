/* eslint-disable consistent-return */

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
  setErrorCommsInsightsCompleted,
  setErrorCommsInsightsUpcoming,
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

// types
import { LevelType } from 'src/@types/global';

interface useProgramInsightsArgs {
  communicationId?: string;
  category?: string;
  period?: string;
}

const useProgramCommsInsights = (programId: string, args?: useProgramInsightsArgs) => {
  const { commsInsights, commsInsightsDelayed, commsInsightsCompleted, commsInsightsUpcoming } =
    useSelector((state: TRootState) => state.communication);
  const dispatch = useDispatch();

  // Communication Insights - Program Level
  const getSetFunction = (label) => {
    switch (label) {
      case 'delayed':
        return setCommsInsightsDelayed;
      case 'upcoming':
        return setCommsInsightsUpcoming;
      case 'completed':
        return setCommsInsightsCompleted;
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
    programId && args?.category && args?.period
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v4/insights?id=${programId}&level=${LevelType.PROGRAM}&type=communication&category=${args?.category}&period=${args?.period}`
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

    // Response data
    commsInsights,
    commsInsightsDelayed,
    commsInsightsUpcoming,
    commsInsightsCompleted,

    // mutate
    mutateCommsInsights,
  };
};

export default useProgramCommsInsights;
