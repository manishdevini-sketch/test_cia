'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setErrorProgramPlannedCommunications,
  setProgramPlannedCommunications,
} from 'src/redux/slices/communication';

// utils
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { postFetcher } from 'src/utils/postFetcher';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// fallback
import { fallbackProgramPlannedCommunications } from 'src/fallback/cmp/programPlannedCommunications';

// validator
import {
  ProgramPlannedCommunications,
  ProgramPlannedCommunicationsSchema,
} from 'src/validator/communications/programPlannedCommunications';
import { DataPayloadCommsPropsType } from 'src/validator/forms/communications';

const useProgramPlannedCommunications = (
  programId: string,
  payload?: DataPayloadCommsPropsType
) => {
  const { programPlannedCommunications, errorProgramPlannedCommunications } = useSelector(
    (state: TRootState) => state.communication
  );

  const dispatch = useDispatch();
  // Planned Communications
  const handleProgramPlannedCommunicationsError = (error) => {
    dispatch(
      setErrorProgramPlannedCommunications(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setProgramPlannedCommunications(fallbackProgramPlannedCommunications));
  };

  const cePlannedCommsAPI = `${config.apiBaseUrl}${PATH_API.backendComms}/v4/planned-engagements`;

  const {
    mutate: mutateProgramCEPlannedComms,
    isLoading: isLoadingProgramCEPlannedComms,
    isValidating: isValidatingProgramCEPlannedComms,
  } = useSWR(
    programId && payload ? { url: cePlannedCommsAPI, requestBody: { ...payload } } : null,
    ({ url, requestBody }) => postFetcher(url, requestBody),
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProgramPlannedCommunications }) => {
        handleSuccessfulApiResponse(
          res.data,
          setProgramPlannedCommunications,
          ProgramPlannedCommunicationsSchema,
          handleProgramPlannedCommunicationsError,
          dispatch
        );
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProgramPlannedCommunications(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProgramPlannedCommunications(fallbackProgramPlannedCommunications));
      },
    }
  );

  return {
    // Loading states
    isLoadingProgramCEPlannedComms,

    // Validating states
    isValidatingProgramCEPlannedComms,

    // Error states
    errorProgramPlannedCommunications,

    // Response data
    programPlannedCommunications,

    // Mutation
    mutateProgramCEPlannedComms,
  };
};

export default useProgramPlannedCommunications;
