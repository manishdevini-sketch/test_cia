'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setErrorProjectStakeholderInsightsMostImpact,
  setErrorProjectStakeholderInsightsNeedsAttention,
  setProjectStakeholderInsightsMostImpact,
  setProjectStakeholderInsightsNeedsAttention,
} from 'src/redux/slices/stakeholder';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import {
  ProjectStakeholderInsights,
  ProjectStakeholderInsightsSchema,
} from 'src/validator/stakeholder';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

interface useProjectStakeholderInsightsArgs {
  category?: string;
  period?: string;
}

const useProjectStakeholderInsights = (
  projectId: string,
  args?: useProjectStakeholderInsightsArgs
) => {
  const dispatch = useDispatch();

  // State
  const {
    projectStakeholderInsights,
    projectStakeholderInsightsMostImpact,
    projectStakeholderInsightsNeedsAttention,
    errorProjectStakeholderInsights,
    errorProjectStakeholderInsightsMostImpact,
    errorProjectStakeholderInsightsNeedsAttention,
    stakeholderTable,
    errorStakeholderTable,
    stakeholderPrioritization,
    errorStakeholderPrioritization,
    recommendations,
    errorRecommendations,
  } = useSelector((state: TRootState) => state.stakeholder);

  // Project Stakeholder Insights

  const getSetFunction = (label) => {
    switch (label) {
      case 'needsAttention':
        return setProjectStakeholderInsightsNeedsAttention;
      case 'mostImpacted':
        return setProjectStakeholderInsightsMostImpact;
      default:
        return null;
    }
  };

  const getErrorFunction = (label, error) => {
    switch (label) {
      case 'needsAttention':
        return setErrorProjectStakeholderInsightsNeedsAttention(error);
      case 'mostImpacted':
        return setErrorProjectStakeholderInsightsMostImpact(error);
      default:
        return { type: 'UNKNOWN_ERROR', payload: error };
    }
  };

  const handleStakeholderProjectInsightParseError = (error) => {
    dispatch(
      getErrorFunction(
        args?.category,
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
  };

  const stakeholderInsightsApi = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v4/insights?id=${projectId}&level=PROJECT&type=stakeholder&category=${args?.category}&period=${args?.period}`;

  const {
    mutate: mutateProjectStakeholderInsights,
    isLoading: isLoadingStakeholderInsights,
    isValidating: isValidatingStakeholderInsights,
  } = useSWR(projectId && args?.category && args?.period ? stakeholderInsightsApi : null, fetcher, {
    revalidateOnFocus: false,
    onSuccess: (res: { success: boolean; data: ProjectStakeholderInsights }) =>
      handleSuccessfulApiResponse(
        res.data,
        getSetFunction(args?.category),
        ProjectStakeholderInsightsSchema,
        handleStakeholderProjectInsightParseError,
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
    errorProjectStakeholderInsights,
    errorProjectStakeholderInsightsMostImpact,
    errorProjectStakeholderInsightsNeedsAttention,
    errorStakeholderTable,
    errorStakeholderPrioritization,
    errorRecommendations,

    // Response data
    projectStakeholderInsights,
    projectStakeholderInsightsMostImpact,
    projectStakeholderInsightsNeedsAttention,
    stakeholderTable,
    stakeholderPrioritization,
    recommendations,

    // mutation
    mutateProjectStakeholderInsights,
  };
};

export default useProjectStakeholderInsights;
