'use client';

// packages
import useSWR from 'swr';

// redux
import { TRootState } from 'src/redux/rootReducer';
import { useDispatch, useSelector } from 'src/redux/store';
import { setPrograms, setErrorPrograms } from 'src/redux/slices/programs';

// routes
import { PATH_API } from 'src/routes/paths';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// constants
import { Status } from 'src/constants/projects';

// validator
import { ProgramOverviewArray, ProgramOverviewArraySchema } from 'src/validator/program';

// fallback
import { fallbackPrograms } from 'src/fallback/cmp/program';

// hooks
import useAuth from 'src/hooks/useAuth';

// config
import config from '@/config';

const usePrograms = () => {
  const { programs, errorPrograms } = useSelector((state: TRootState) => state.programs);

  const dispatch = useDispatch();
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;

  const programOverview = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/programs?clientId=${clientUId}`;

  // GetPrograms
  const handleProjectsParseError = (error) => {
    dispatch(
      setErrorPrograms(error?.message.toString() || error.toString() || 'Validation failed')
    );
    dispatch(setPrograms(fallbackPrograms));
  };

  // intercept the programs array before validating and remap values to account for API response inconsistencies
  const remapInvalidProgramProperties = (program) => {
    const updatedProgram = { ...program };
    // Re-map a Program's status field to be 'Draft' if it is set to null by the backend
    if (updatedProgram.status === null) {
      updatedProgram.status = Status.Draft.toString();
    }
    return updatedProgram;
  };

  const {
    // mutate() is necessary to be called when you do an update/mutation so it refetches
    data: dataPrograms,
    mutate: mutatePrograms,
    isLoading: isLoadingPrograms,
    isValidating: isValidatingPrograms,
  } = useSWR(
    clientUId ? programOverview : null,
    // a helper function for making API calls
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: { programs: ProgramOverviewArray } }) =>
        // a helper function for handling successful API responses
        handleSuccessfulApiResponse(
          res.data.programs.map(remapInvalidProgramProperties),
          setPrograms,
          ProgramOverviewArraySchema,
          handleProjectsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorPrograms(res?.error?.toString() || 'Fetching failed'));
        dispatch(setPrograms(fallbackPrograms));
      },
    }
  );

  return {
    // Loading states
    isLoadingPrograms: isLoadingPrograms || !dataPrograms,

    // Validating states
    isValidatingPrograms: isValidatingPrograms || !dataPrograms,

    // Error states
    errorPrograms,

    // Return value based on fetcher error value
    fetchFailed: !dataPrograms || false,

    // Response data
    programs,

    // Mutation
    mutatePrograms,
  };
};

export default usePrograms;
