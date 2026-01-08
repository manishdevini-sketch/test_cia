'use client';

// packages
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';

// redux
import { TRootState } from 'src/redux/rootReducer';
import { useSelector, useDispatch } from 'react-redux';
import {
  setCommsInsightsCompleted,
  setCommsInsightsDelayed,
  setCommsInsightsUpcoming,
  setCommsRecommendations,
  setErrorCommsRecommendations,
  setCommsRecommendationRibbon,
  setErrorCommsRecommendationRibbon,
  setErrorCreateCommunication,
  setErrorUpdateCommunication,
  setErrorDeleteProjectCommunications,
  setErrorCEDetails,
  setCEDetails,
  setErrorCommunicationTable,
  setCommunicationTable,
  setCommunicationTableConfig,
  setErrorCommsInsightsUpcoming,
  setErrorCommsInsightsCompleted,
  setErrorCommsInsightsDelayed,
} from 'src/redux/slices/communication';

// fallback
import {
  fallbackCommsRecommendations,
  fallbackCommsRecommendationRibbon,
  fallbackCeDetails,
  fallbackCommunicationTable,
} from 'src/fallback/cmp/communications';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import postRequest from 'src/utils/postRequest';
import deleteRequest from 'src/utils/deleteRequest';

// validator
import {
  CEDetailSchema,
  CommsTableConfig,
  CommsTableSchema,
  CommunicationDetails,
  CommunicationsArray,
} from 'src/validator/communications/communications';
import { CommsInsight, CommsInsightSchema } from 'src/validator/communications/commsInsight';
import {
  CommsRecommendationArray,
  CommsRecommendationArraySchema,
} from 'src/validator/communications/commsRecommendation';
import {
  CommsRecommendationRibbonArray,
  CommsRecommendationRibbonArraySchema,
} from 'src/validator/communications/commsRecommendationRibbon';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';
import { postFetcher } from 'src/utils/postFetcher';

// type
import { LevelType } from 'src/@types/global';

interface useProjectCommunicationsArgs {
  communicationId?: string;
  category?: string;
  period?: string;
}

const useProjectCommunications = (projectId: string, args?: useProjectCommunicationsArgs) => {
  const {
    commsInsights,
    commsInsightsDelayed,
    commsInsightsCompleted,
    commsInsightsUpcoming,
    errorCommsInsights,
    errorCommsInsightsDelayed,
    errorCommsInsightsUpcoming,
    errorCommsInsightsCompleted,
    commsRecommendations,
    errorCommsRecommendations,
    commsRecommendationRibbon,
    errorCommsRecommendationRibbon,
    errorCreateCommunication,
    errorUpdateCommunication,
    ceDetails,
    errorCEDetails,
    communicationTable,
    errorCommunicationTable,
  } = useSelector((state: TRootState) => state.communication);
  const dispatch = useDispatch();

  // CommsRecommendations - Comms
  const handleCommsRecommendationsParseError = (error) => {
    dispatch(
      setErrorCommsRecommendations(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setCommsRecommendations(fallbackCommsRecommendations));
  };
  const {
    mutate: mutateCommsRecommendations,
    isLoading: isLoadingCommsRecommendations,
    isValidating: isValidatingCommsRecommendations,
  } = useSWR(
    projectId
      ? `${config.apiBaseUrl}${PATH_API.backendComms}/v3/recommendations?id=${projectId}&level=PROJECT`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: CommsRecommendationArray }) =>
        handleSuccessfulApiResponse(
          res.data,
          setCommsRecommendations,
          CommsRecommendationArraySchema,
          handleCommsRecommendationsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCommsRecommendations(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCommsRecommendations(fallbackCommsRecommendations));
      },
    }
  );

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
  const handleCommsRibbonParseError = (error) => {
    dispatch(
      setErrorCommsRecommendationRibbon(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setCommsRecommendationRibbon(fallbackCommsRecommendationRibbon));
  };
  const {
    mutate: mutateCommsRecommendationRibbon,
    isLoading: isLoadingCommsRecommendationRibbon,
    isValidating: isValidatingCommsRecommendationRibbon,
  } = useSWR(
    projectId
      ? `${config.apiBaseUrl}${PATH_API.backendComms}/v1/recommendation-ribbon?projectId=${projectId}`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: CommsRecommendationRibbonArray }) =>
        handleSuccessfulApiResponse(
          res.data,
          setCommsRecommendationRibbon,
          CommsRecommendationRibbonArraySchema,
          handleCommsRibbonParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCommsRecommendationRibbon(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCommsRecommendationRibbon(fallbackCommsRecommendationRibbon));
      },
    }
  );

  // Calendar Event Details
  const handleCEDetailParseError = (error) => {
    dispatch(
      setErrorCEDetails(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    dispatch(setCEDetails(fallbackCeDetails));
  };
  const {
    mutate: mutateCEDetail,
    isLoading: isLoadingCEDetail,
    isValidating: isValidatingCEDetail,
  } = useSWR(
    projectId && args?.communicationId
      ? `${config.apiBaseUrl}${PATH_API.backendComms}/v3/${args.communicationId}/details`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: CommunicationDetails }) =>
        handleSuccessfulApiResponse(
          res.data,
          setCEDetails,
          CEDetailSchema,
          handleCEDetailParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCEDetails(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCEDetails(fallbackCeDetails));
      },
    }
  );

  // Create Communication
  const { trigger: createCommunication, isMutating: isLoadingCreateCommunication } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendComms}/v2/create?projectId=${projectId}`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorCreateCommunication(null));
      },
      onError: (res) => {
        dispatch(setErrorCreateCommunication(res?.error || res?.data));
      },
    }
  );

  // Update Communication
  const { trigger: updateCommunication, isMutating: isLoadingUpdateCommunication } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendComms}/v1/update-table?projectId=${projectId}&communicationId=${args?.communicationId}`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorUpdateCommunication(null));
      },
      onError: (res) => {
        dispatch(setErrorUpdateCommunication(res?.error || res?.data));
      },
    }
  );

  // Delete Communication
  const { trigger: deleteProjectCommunication, isMutating: isLoadingDeleteProjectCommunication } =
    useSWRMutation(
      `${config.apiBaseUrl}${PATH_API.backendComms}/v2/delete?projectId=${projectId}&communicationIds=${args?.communicationId}`,
      deleteRequest,
      {
        onSuccess: () => {
          dispatch(setErrorDeleteProjectCommunications(null));
        },
        onError: (res) => {
          dispatch(setErrorDeleteProjectCommunications(res?.error || res?.data));
        },
      }
    );

  // Communication Table
  const handleCommunicationsTableParseError = (error) => {
    dispatch(
      setErrorCommunicationTable(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setCommunicationTable(fallbackCommunicationTable));
  };

  const calendarTableApi = `${config.apiBaseUrl}${PATH_API.backendComms}/v3/communication-table`;
  const onApplyClickThroughManageColoumn = async (activeColumns) => {
    try {
      const res = await postFetcher(calendarTableApi, {
        id: projectId,
        level: LevelType.PROJECT,
        activeColumns: activeColumns.map((item) => ({ name: item })),
      });
      handleSuccessfulApiResponse(
        res.data,
        setCommunicationTable,
        CommsTableSchema,
        handleCommunicationsTableParseError,
        dispatch
      );
    } catch (error) {
      dispatch(setErrorCommunicationTable(error?.toString() || 'Fetching failed'));
      dispatch(setCommunicationTable(fallbackCommunicationTable));
    }
  };
  const {
    mutate: mutateCommunicationsTable,
    isLoading: isLoadingProjectCommunicationsTable,
    isValidating: isValidatingProjectCommunicationsTable,
  } = useSWR(
    projectId ? calendarTableApi : null,
    () =>
      postFetcher(calendarTableApi, {
        id: projectId,
        level: LevelType.PROJECT,
        activeColumns: [],
      }),
    {
      revalidateOnFocus: false,
      onSuccess: (res: {
        success: boolean;
        data: CommunicationsArray;
        tableConfig: CommsTableConfig;
      }) => {
        dispatch(setCommunicationTableConfig(res.tableConfig));
        handleSuccessfulApiResponse(
          res.data,
          setCommunicationTable,
          CommsTableSchema,
          handleCommunicationsTableParseError,
          dispatch
        );
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCommunicationTable(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCommunicationTable(fallbackCommunicationTable));
      },
    }
  );

  return {
    // Loading states
    isLoadingCommsInsights,
    isLoadingCommsRecommendations,
    isLoadingCommsRecommendationRibbon,
    isLoadingCreateCommunication,
    isLoadingUpdateCommunication,
    isLoadingDeleteProjectCommunication,
    isLoadingCEDetail,
    isLoadingProjectCommunicationsTable,

    // Validating states
    isValidatingCommsInsights,
    isValidatingCommsRecommendations,
    isValidatingCommsRecommendationRibbon,
    isValidatingCEDetail,
    isValidatingProjectCommunicationsTable,

    // Error states
    errorCommsInsights,
    errorCommsInsightsCompleted,
    errorCommsInsightsDelayed,
    errorCommsInsightsUpcoming,
    errorCommsRecommendations,
    errorCommsRecommendationRibbon,
    errorCreateCommunication,
    errorUpdateCommunication,
    errorCEDetails,
    errorCommunicationTable,

    // Response data
    commsInsights,
    commsRecommendations,
    commsRecommendationRibbon,
    ceDetails,
    communicationTable,
    commsInsightsDelayed,
    commsInsightsUpcoming,
    commsInsightsCompleted,

    // mutation
    createCommunication,
    updateCommunication,
    deleteProjectCommunication,
    mutateCEDetail,
    mutateCommunicationsTable,
    mutateCommsInsights,
    mutateCommsRecommendations,
    mutateCommsRecommendationRibbon,
    onApplyClickThroughManageColoumn,
  };
};

export default useProjectCommunications;
