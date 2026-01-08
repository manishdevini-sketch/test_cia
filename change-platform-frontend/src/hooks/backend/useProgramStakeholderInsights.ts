'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

import {
  setErrorProgramStakeholderInsightsMostImpact,
  setErrorProgramStakeholderInsightsNeedsAttention,
  setProgramStakeholderInsightsMostImpact,
  setProgramStakeholderInsightsNeedsAttention,
} from 'src/redux/slices/stakeholder';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import {
  ProgramStakeholderInsights,
  ProgramStakeholderInsightsSchema,
} from 'src/validator/stakeholder';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// static

interface useProgramStakeholderInsightsArgs {
  category?: string;
  period?: string;
}

const useProgramStakeholderInsights = (
  programId: string,
  args?: useProgramStakeholderInsightsArgs
) => {
  const dispatch = useDispatch();

  // State
  const {
    programStakeholderInsights,
    programStakeholderInsightsMostImpact,
    programStakeholderInsightsNeedsAttention,
    errorProgramStakeholderInsights,
    errorProgramStakeholderInsightsMostImpact,
    errorProgramStakeholderInsightsNeedsAttention,
  } = useSelector((state: TRootState) => state.stakeholder);

  // Projet Stakeholder Insights

  const getSetFunction = (label) => {
    switch (label) {
      case 'needsAttention':
        return setProgramStakeholderInsightsNeedsAttention;
      case 'mostImpacted':
        return setProgramStakeholderInsightsMostImpact;
      default:
        return null;
    }
  };

  const getErrorFunction = (label, error) => {
    switch (label) {
      case 'needsAttention':
        return setErrorProgramStakeholderInsightsNeedsAttention(error);
      case 'mostImpacted':
        return setErrorProgramStakeholderInsightsMostImpact(error);
      default:
        return { type: 'UNKNOWN_ERROR', payload: error };
    }
  };

  const handleStakeholderProgramInsightParseError = (error) => {
    dispatch(
      getErrorFunction(
        args?.category,
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
  };

  const stakeholderInsightsApi = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v4/insights?id=${programId}&level=PROGRAM&type=stakeholder&category=${args?.category}&period=${args?.period}`;

  const {
    mutate: mutateStakeholderProgramInsights,
    isLoading: isLoadingStakeholderInsights,
    isValidating: isValidatingStakeholderInsights,
  } = useSWR(programId && args?.category && args?.period ? stakeholderInsightsApi : null, fetcher, {
    revalidateOnFocus: false,
    onSuccess: (res: { success: boolean; data: ProgramStakeholderInsights }) =>
      handleSuccessfulApiResponse(
        res.data,
        getSetFunction(args?.category),
        ProgramStakeholderInsightsSchema,
        handleStakeholderProgramInsightParseError,
        dispatch
      ),

    onError: (res: { success: boolean; error: string }) => {
      dispatch(getErrorFunction(args?.category, res?.error?.toString() || 'Fetching failed'));
    },
  });

  return {
    // Loading states
    isLoadingStakeholderInsights,

    // Validating states
    isValidatingStakeholderInsights,

    // Error States
    errorProgramStakeholderInsights,
    errorProgramStakeholderInsightsMostImpact,
    errorProgramStakeholderInsightsNeedsAttention,

    // Response data
    programStakeholderInsights,
    programStakeholderInsightsMostImpact,
    programStakeholderInsightsNeedsAttention,

    // mutation
    mutateStakeholderProgramInsights,
  };
};

export default useProgramStakeholderInsights;
