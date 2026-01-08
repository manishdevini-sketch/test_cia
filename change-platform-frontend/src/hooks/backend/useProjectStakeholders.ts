'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setErrorPrioritizationGraph,
  setErrorProjectStakeholderInsightsMostImpact,
  setErrorProjectStakeholderInsightsNeedsAttention,
  setErrorRecommendations,
  setErrorStakeholderTable,
  setPrioritizationGraph,
  setProjectStakeholderInsightsMostImpact,
  setProjectStakeholderInsightsNeedsAttention,
  setRecommendations,
  setStakeholderTable,
  setStakeholderTableConfig,
} from 'src/redux/slices/stakeholder';

// fallbackimport
import {
  fallbackProjectStakeholderPrioritization,
  fallbackRecommendations,
  fallbackStakeholderTable,
} from 'src/fallback/cmp/stakeholder';

// utils
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { postFetcher } from 'src/utils/postFetcher';

// validator
import {
  ProjectStakeholderPrioritization,
  ProjectStakeholderPrioritizationsSchema,
  Recommendations,
  RecommendationsSchema,
  Stakeholders,
  StakeholderTableConfig,
  StakeholderTableResponseSchema,
} from 'src/validator/stakeholder';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// types
import { LevelType } from 'src/@types/global';
import { DataPayloadProps } from 'src/@types/organizationFilters';
import useProjectStakeholderInsights from 'src/hooks/backend/useProjectStakeholderInsights';

interface useProjectStakeholderArgs {
  category?: string;
  period?: string;
}

const useProjectStakeholders = (
  projectId: string,
  payload?: DataPayloadProps,
  args?: useProjectStakeholderArgs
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

  // Stakeholder Table
  const handleStakeholderTableDataParseError = (error) => {
    setErrorStakeholderTable(
      dispatch(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    setStakeholderTable(fallbackStakeholderTable);
  };

  const stakeholderTableApi = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v5/tables`;

  const filteringOptions = {
    workstreamIds: [],
    level04Ids: [],
    location1Ids: [],
    location2Ids: [],
    location3Ids: [],
    businessProcessLevel1Ids: [],
    businessProcessLevel2Ids: [],
    businessProcessLevel3Ids: [],
  };

  const requestBodyTable = {
    id: projectId,
    level: 'PROJECT',
    ...filteringOptions,
  };

  const {
    mutate: mutateProjectStakeholderTable,
    isLoading: isLoadingStakeholderTableData,
    isValidating: isValidatingStakeholderTableData,
  } = useSWR(
    projectId ? stakeholderTableApi : null,
    () => postFetcher(stakeholderTableApi, requestBodyTable),
    {
      revalidateOnFocus: false,
      onSuccess: (res: {
        success: boolean;
        data: Stakeholders;
        tableConfig: StakeholderTableConfig;
      }) => {
        dispatch(setStakeholderTableConfig(res.tableConfig));
        handleSuccessfulApiResponse(
          res.data,
          setStakeholderTable,
          StakeholderTableResponseSchema,
          handleStakeholderTableDataParseError,
          dispatch
        );
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorStakeholderTable(res.error?.toString() || 'Fetching failed'));
        dispatch(setStakeholderTable(fallbackStakeholderTable));
      },
    }
  );

  // Stakeholder Prioritization
  const handleStakeholderPrioritizationParseError = (error) => {
    dispatch(
      setErrorPrioritizationGraph(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setPrioritizationGraph(fallbackProjectStakeholderPrioritization));
  };

  const stakeholderPrioritizationApi = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v5/prioritizations`;
  const requestBodyPrioritization = {
    id: projectId,
    level: LevelType.PROJECT,
    content: payload?.content,
    channel: payload?.channel,
    workstreamIds: payload?.workstreams ?? [],
    level04Ids: payload?.stakeholders ?? [],
    location1Ids: payload?.location1 ?? [],
    location2Ids: payload?.location2 ?? [],
    location3Ids: payload?.location3 ?? [],
    businessProcessLevel1Ids: payload?.bph1 ?? [],
    businessProcessLevel2Ids: payload?.bph2 ?? [],
    businessProcessLevel3Ids: payload?.bph3 ?? [],
    level01Ids: payload?.level01Ids ?? [],
    level02Ids: payload?.level02Ids ?? [],
    level03Ids: payload?.level03Ids ?? [],
  };

  const {
    mutate: mutateProjectStakeholderPrioritization,
    isLoading: isLoadingStakeholderPrioritization,
    isValidating: isValidatingStakeholderPrioritization,
  } = useSWR(
    projectId
      ? { url: stakeholderPrioritizationApi, requestBody: { ...requestBodyPrioritization } }
      : null,
    ({ url, requestBody }) => postFetcher(url, requestBody),

    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProjectStakeholderPrioritization }) =>
        handleSuccessfulApiResponse(
          res.data,
          setPrioritizationGraph,
          ProjectStakeholderPrioritizationsSchema,
          handleStakeholderPrioritizationParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorPrioritizationGraph(res?.error?.toString() || 'Fetching failed'));
        dispatch(setPrioritizationGraph(fallbackProjectStakeholderPrioritization));
      },
    }
  );

  // Recommendations
  const handleRecommendationsParseError = (error) => {
    dispatch(
      setErrorRecommendations(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    dispatch(setRecommendations(fallbackRecommendations));
  };

  const recommendationsApi = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v1/recommendations`;
  const requestBodyRecommendations = {
    id: projectId,
    level: 'PROJECT',
  };

  const {
    mutate: mutateRecommendations,
    isLoading: isLoadingRecommendations,
    isValidating: isValidatingRecommendations,
  } = useSWR(
    projectId ? recommendationsApi : null,
    () => postFetcher(recommendationsApi, requestBodyRecommendations),
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: Recommendations }) =>
        handleSuccessfulApiResponse(
          res.data,
          setRecommendations,
          RecommendationsSchema,
          handleRecommendationsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorRecommendations(res?.error?.toString() || 'Fetching failed'));
        dispatch(setRecommendations(fallbackRecommendations));
      },
    }
  );

  const {
    mutateProjectStakeholderInsights,
    isLoadingStakeholderInsights,
    isValidatingStakeholderInsights,
  } = useProjectStakeholderInsights(projectId, args);

  return {
    // Loading states
    isLoadingStakeholderInsights,
    isLoadingStakeholderTableData,
    isLoadingStakeholderPrioritization,
    isLoadingRecommendations,

    // Validating states
    isValidatingStakeholderInsights,
    isValidatingStakeholderTableData,
    isValidatingStakeholderPrioritization,
    isValidatingRecommendations,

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
    mutateProjectStakeholderTable,
    mutateProjectStakeholderInsights,
    mutateProjectStakeholderPrioritization,
    mutateRecommendations,
  };
};

export default useProjectStakeholders;
