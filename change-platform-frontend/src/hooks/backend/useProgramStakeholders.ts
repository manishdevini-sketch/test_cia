'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setErrorStakeholderTable,
  setProgramStakeholderTableConfig,
  setStakeholderTable,
} from 'src/redux/slices/programStakeholderTable';
import {
  setErrorProgramPrioritizationGraph,
  setErrorProgramStakeholderInsightsMostImpact,
  setErrorProgramStakeholderInsightsNeedsAttention,
  setErrorRecommendations,
  setProgramPrioritizationGraph,
  setRecommendations,
} from 'src/redux/slices/stakeholder';

// fallbackimport
import {
  fallbackProgramStakeholderPrioritization,
  fallbackRecommendations,
  fallbackStakeholderTable,
} from 'src/fallback/cmp/stakeholder';

// utils
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { postFetcher } from 'src/utils/postFetcher';

// validator
import {
  ProgramStakeholderPrioritization,
  ProgramStakeholderPrioritizationsSchema,
  ProgramStakeholders,
  Recommendations,
  RecommendationsSchema,
  StakeholderTableConfig,
  StakeholderTableResponseSchema,
} from 'src/validator/stakeholder';

// types
import { LevelType } from 'src/@types/global';
import { DataPayloadProps } from 'src/@types/organizationFilters';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// static
import useProgramStakeholderInsights from 'src/hooks/backend/useProgramStakeholderInsights';

interface useProgramStakeholderArgs {
  category?: string;
  period?: string;
}

const useProgramStakeholders = (
  programId: string,
  payload?: DataPayloadProps,
  args?: useProgramStakeholderArgs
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
    programStakeholderPrioritization,
    errorProgramStakeholderPrioritization,
    recommendations,
    errorRecommendations,
  } = useSelector((state: TRootState) => state.stakeholder);

  const { stakeholderTable, errorStakeholderTable } = useSelector(
    (state: TRootState) => state.programStakeholderTable
  );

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

  // Stakeholder Prioritization
  const handleStakeholderPrioritizationParseError = (error) => {
    dispatch(
      setErrorProgramPrioritizationGraph(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setProgramPrioritizationGraph(fallbackProgramStakeholderPrioritization));
  };

  const stakeholderPrioritizationApi = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v5/prioritizations`;
  const requestBodyPrioritization = {
    id: programId,
    level: LevelType.PROGRAM,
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
    mutate: mutateProgramStakeholderPrioritization,
    isLoading: isLoadingStakeholderPrioritization,
    isValidating: isValidatingStakeholderPrioritization,
  } = useSWR(
    programId
      ? { url: stakeholderPrioritizationApi, requestBody: { ...requestBodyPrioritization } }
      : null,
    ({ url, requestBody }) => postFetcher(url, requestBody),
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProgramStakeholderPrioritization }) =>
        handleSuccessfulApiResponse(
          res.data,
          setProgramPrioritizationGraph,
          ProgramStakeholderPrioritizationsSchema,
          handleStakeholderPrioritizationParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProgramPrioritizationGraph(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProgramPrioritizationGraph(fallbackProgramStakeholderPrioritization));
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
    id: programId,
    level: LevelType.PROGRAM,
  };

  const {
    mutate: mutateRecommendations,
    isLoading: isLoadingRecommendations,
    isValidating: isValidatingRecommendations,
  } = useSWR(
    programId ? recommendationsApi : null,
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
    id: programId,
    level: 'PROGRAM',
    ...filteringOptions,
  };

  const {
    mutate: mutateStakeholderTableData,
    isLoading: isLoadingStakeholderTableData,
    isValidating: isValidatingStakeholderTableData,
  } = useSWR(
    programId ? stakeholderTableApi : null,
    () => postFetcher(stakeholderTableApi, requestBodyTable),
    {
      revalidateOnFocus: false,
      onSuccess: (res: {
        success: boolean;
        data: ProgramStakeholders;
        tableConfig: StakeholderTableConfig;
      }) => {
        dispatch(setProgramStakeholderTableConfig(res.tableConfig));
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

  const {
    mutateStakeholderProgramInsights,
    isLoadingStakeholderInsights,
    isValidatingStakeholderInsights,
  } = useProgramStakeholderInsights(programId, args);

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
    errorProgramStakeholderInsights,
    errorProgramStakeholderInsightsMostImpact,
    errorProgramStakeholderInsightsNeedsAttention,
    errorStakeholderTable,
    errorProgramStakeholderPrioritization,
    errorRecommendations,

    // Response data
    programStakeholderInsights,
    programStakeholderInsightsMostImpact,
    programStakeholderInsightsNeedsAttention,
    stakeholderTable,
    programStakeholderPrioritization,
    recommendations,

    // mutation
    mutateRecommendations,
    mutateStakeholderTableData,
    mutateProgramStakeholderPrioritization,
    mutateStakeholderProgramInsights,
  };
};

export default useProgramStakeholders;
