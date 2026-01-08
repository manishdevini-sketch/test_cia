/* eslint-disable consistent-return */

'use client';

// packages
import useSWR from 'swr';

// redux
import { TRootState } from 'src/redux/rootReducer';
import { useSelector, useDispatch } from 'react-redux';
import {
  setErrorCommsRecommendations,
  setCommsRecommendations,
  setCommsInsightsCompleted,
  setCommsInsightsDelayed,
  setCommsInsightsUpcoming,
  setErrorCommsInsightsCompleted,
  setErrorCommsInsightsUpcoming,
  setErrorCommsInsightsDelayed,
} from 'src/redux/slices/communication';
import {
  setProgramCommunicationTable,
  setErrorProgramCommunicationTable,
} from 'src/redux/slices/programCommunication';

// fallback
import {
  fallbackCommsRecommendations,
  fallbackProgramCommunicationTable,
} from 'src/fallback/cmp/communications';

// utils
import fetcher from 'src/utils/fetcher';
import { postFetcher } from 'src/utils/postFetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import { CommsTableSchema } from 'src/validator/communications/communications';

import {
  CommsRecommendationArray,
  CommsRecommendationArraySchema,
} from 'src/validator/communications/commsRecommendation';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// types
import { LevelType } from 'src/@types/global';
import useProgramCommunicationsTable from 'src/hooks/backend/useProgramCommunicationTable';
import useProgramInsightsOverview from 'src/hooks/backend/useProgramCommsInsights';

interface useProgramCommunicationsArgs {
  communicationId?: string;
  category?: string;
  period?: string;
}

const useProgramCommunications = (programId: string, args?: useProgramCommunicationsArgs) => {
  const {
    commsRecommendations,
    commsInsights,
    commsInsightsDelayed,
    commsInsightsCompleted,
    commsInsightsUpcoming,
    programCommunicationTable,
    errorProgramCommunicationTable,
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
    programId
      ? `${config.apiBaseUrl}${PATH_API.backendComms}/v3/recommendations?id=${programId}&level=PROGRAM`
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

  // Communication Table
  const handleCommunicationsTableParseError = (error) => {
    dispatch(
      setErrorProgramCommunicationTable(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setProgramCommunicationTable(fallbackProgramCommunicationTable));
  };

  const calendarTableApi = `${config.apiBaseUrl}${PATH_API.backendComms}/v3/communication-table`;

  const onApplyClickThroughManageColoumn = async (activeColumns) => {
    try {
      const res = await postFetcher(calendarTableApi, {
        id: programId,
        level: LevelType.PROGRAM,
        activeColumns: activeColumns.map((item) => ({ name: item })),
      });
      handleSuccessfulApiResponse(
        res.data,
        setProgramCommunicationTable,
        CommsTableSchema,
        handleCommunicationsTableParseError,
        dispatch
      );
    } catch (error) {
      dispatch(setErrorProgramCommunicationTable(error?.toString() || 'Fetching failed'));
      dispatch(setProgramCommunicationTable(fallbackProgramCommunicationTable));
    }
  };

  const {
    mutateCommunicationsTable,
    isLoadingProgramCommunicationsTable,
    isValidatingProgramCommunicationsTable,
  } = useProgramCommunicationsTable(programId, args);

  const { mutateCommsInsights, isLoadingCommsInsights, isValidatingCommsInsights } =
    useProgramInsightsOverview(programId, args);

  return {
    // Loading states
    isLoadingCommsRecommendations,
    isLoadingCommsInsights,
    isLoadingProgramCommunicationsTable,

    // Validating states
    isValidatingCommsInsights,
    isValidatingCommsRecommendations,
    isValidatingProgramCommunicationsTable,

    // Error states
    errorProgramCommunicationTable,

    // Response data
    commsRecommendations,
    commsInsights,
    commsInsightsDelayed,
    commsInsightsUpcoming,
    commsInsightsCompleted,
    programCommunicationTable,

    // mutate
    mutateCommsRecommendations,
    mutateCommsInsights,
    mutateCommunicationsTable,

    onApplyClickThroughManageColoumn,
  };
};

export default useProgramCommunications;
