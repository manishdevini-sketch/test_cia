/* eslint-disable consistent-return */

'use client';

// packages
import useSWR from 'swr';

// redux
import { TRootState } from 'src/redux/rootReducer';
import { useSelector, useDispatch } from 'react-redux';
import {
  setProgramCommunicationTable,
  setProgramCommunicationTableConfig,
  setErrorProgramCommunicationTable,
} from 'src/redux/slices/programCommunication';

// fallback
import { fallbackProgramCommunicationTable } from 'src/fallback/cmp/communications';

// utils
import { postFetcher } from 'src/utils/postFetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import {
  CommsTableConfig,
  CommsTableSchema,
  ProgramCommsTable,
} from 'src/validator/communications/communications';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// types
import { LevelType } from 'src/@types/global';

interface useProgramCommunicationsTableArgs {
  communicationId?: string;
  category?: string;
  period?: string;
}

const useProgramCommunicationsTable = (
  programId: string,
  args?: useProgramCommunicationsTableArgs
) => {
  const { programCommunicationTable, errorProgramCommunicationTable } = useSelector(
    (state: TRootState) => state.communication
  );
  const dispatch = useDispatch();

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

  const {
    mutate: mutateCommunicationsTable,
    isLoading: isLoadingProgramCommunicationsTable,
    isValidating: isValidatingProgramCommunicationsTable,
  } = useSWR(
    programId ? calendarTableApi : null,
    () =>
      postFetcher(calendarTableApi, {
        id: programId,
        level: LevelType.PROGRAM,
        activeColumns: [],
      }),
    {
      revalidateOnFocus: false,
      onSuccess: (res: {
        success: boolean;
        data: ProgramCommsTable;
        tableConfig: CommsTableConfig;
      }) => {
        dispatch(setProgramCommunicationTableConfig(res.tableConfig));
        handleSuccessfulApiResponse(
          res.data,
          setProgramCommunicationTable,
          CommsTableSchema,
          handleCommunicationsTableParseError,
          dispatch
        );
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProgramCommunicationTable(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProgramCommunicationTable(fallbackProgramCommunicationTable));
      },
    }
  );

  return {
    // Loading states
    isLoadingProgramCommunicationsTable,

    // Validating states
    isValidatingProgramCommunicationsTable,

    // Error states
    errorProgramCommunicationTable,

    // Response data

    programCommunicationTable,

    // mutate
    mutateCommunicationsTable,
  };
};

export default useProgramCommunicationsTable;
