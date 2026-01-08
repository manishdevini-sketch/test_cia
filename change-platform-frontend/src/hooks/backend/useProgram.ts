'use client';

// packages
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setErrorCreateProgram,
  setErrorProgram,
  setErrorUpdateProgram,
  setProgram,
} from 'src/redux/slices/program';

// fallback
import { fallbackProgram } from 'src/fallback/cmp/program';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import postRequest from 'src/utils/postRequest';

// validator
import { ProgramDetailData, ProgramDetailSchema } from 'src/validator/program';

// routes
import { PATH_API, PATH_PAGE } from 'src/routes/paths';

// hooks
import useAuth from 'src/hooks/useAuth';

// config
import config from '@/config';

// router
import { useRouter } from 'next/navigation';

const useProgram = (programId: string) => {
  const router = useRouter();
  const { programInsights, errorProgramInsights, errorProgram, program } = useSelector(
    (state: TRootState) => state.program
  );
  const dispatch = useDispatch();
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;

  /**
   * GetProgram Detail by Program ID
   */
  const handleProgramParseError = (error) => {
    dispatch(setErrorProgram(error?.message.toString() || error.toString() || 'Validation failed'));
    dispatch(setProgram(fallbackProgram));
  };

  const {
    // mutate() is necessary to be called when you do an update/mutation so it refetches
    mutate: _mutateProgram,
    isLoading: isLoadingProgram,
    isValidating: isValidatingProgram,
  } = useSWR(
    programId && clientUId
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v2/programs?clientId=${clientUId}&programId=${programId}`
      : null,
    // a helper function for making API calls
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: { program: ProgramDetailData } }) =>
        // a helper function for handling successful API responses
        handleSuccessfulApiResponse(
          res.data[0],
          setProgram,
          ProgramDetailSchema,
          handleProgramParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProgram(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProgram(fallbackProgram));
      },
    }
  );

  // Check conditions and redirect to 404 if necessary
  if (!isLoadingProgram && !isValidatingProgram && errorProgram) {
    router.push(PATH_PAGE.page404);
  }
  // Create Program
  const { trigger: createProgram, isMutating: isLoadingCreateProgram } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/create-program`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorCreateProgram(null));
        _mutateProgram();
      },
      onError: (res) => {
        dispatch(setErrorCreateProgram(res?.error || res?.data));
      },
    }
  );

  // Update Program
  const { trigger: updateProgram, isMutating: isLoadingUpdateProgram } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/update-program?programId=${programId}&clientId=${clientUId}`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorUpdateProgram(null));
        _mutateProgram();
      },
      onError: (res) => {
        dispatch(setErrorUpdateProgram(res?.error || res?.data));
      },
    }
  );

  return {
    // Loading states
    isLoadingProgram,
    isLoadingCreateProgram,
    isLoadingUpdateProgram,

    // Validating states
    isValidatingProgram,

    // Error states
    errorProgramInsights,
    errorProgram,

    // Response data
    programInsights,
    program,
    createProgram,
    updateProgram,
  };
};

export default useProgram;
