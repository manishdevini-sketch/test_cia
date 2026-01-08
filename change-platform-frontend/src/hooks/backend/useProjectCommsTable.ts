'use client';

// packages
import useSWR from 'swr';

// redux
import { TRootState } from 'src/redux/rootReducer';
import { useSelector, useDispatch } from 'react-redux';
import {
  setErrorCommunicationTable,
  setCommunicationTable,
  setCommunicationTableConfig,
} from 'src/redux/slices/communication';

// fallback
import { fallbackCommunicationTable } from 'src/fallback/cmp/communications';

// utils
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import {
  CommsTableConfig,
  CommsTableSchema,
  CommunicationsArray,
} from 'src/validator/communications/communications';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';
import { postFetcher } from 'src/utils/postFetcher';

// type
import { LevelType } from 'src/@types/global';

const useProjectCommsTable = (projectId: string) => {
  const { communicationTable, errorCommunicationTable } = useSelector(
    (state: TRootState) => state.communication
  );
  const dispatch = useDispatch();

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
    isLoadingProjectCommunicationsTable,

    // Validating states
    isValidatingProjectCommunicationsTable,

    // Error states
    errorCommunicationTable,

    // Response data
    communicationTable,

    // mutation
    mutateCommunicationsTable,
  };
};

export default useProjectCommsTable;
