'use client';

// packages
import useSWR from 'swr';

// redux
import { TRootState } from 'src/redux/rootReducer';
import { useDispatch, useSelector } from 'src/redux/store';
import { setProgramsProjects, setErrorProgramsProjects } from 'src/redux/slices/programs';

// routes
import { PATH_API } from 'src/routes/paths';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// constants
import { Status } from 'src/constants/projects';

// validator
import { MegaMenuProgramArray, MegaMenuProgramArraySchema } from 'src/validator/program';

// fallback
import { fallbackProgramsProjects } from 'src/fallback/cmp/program';

// hooks
import useAuth from 'src/hooks/useAuth';

// config
import config from '@/config';

const useProgramsProjects = () => {
  const { programsProjects, errorProgramsProjects } = useSelector(
    (state: TRootState) => state.programs
  );

  const dispatch = useDispatch();
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;

  const programOverview = `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/programs-projects-details?clientId=${clientUId}`;

  // GetPrograms
  const handleProjectsParseError = (error) => {
    dispatch(
      setErrorProgramsProjects(error?.message.toString() || error.toString() || 'Validation failed')
    );
    dispatch(setProgramsProjects(fallbackProgramsProjects));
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
    data: dataProgramsProjects,
    mutate: mutateProgramsProjects,
    isLoading: isLoadingProgramsProjects,
    isValidating: isValidatingPrograms,
  } = useSWR(
    clientUId ? programOverview : null,
    // a helper function for making API calls
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: MegaMenuProgramArray }) =>
        // a helper function for handling successful API responses
        handleSuccessfulApiResponse(
          res.data.map(remapInvalidProgramProperties),
          setProgramsProjects,
          MegaMenuProgramArraySchema,
          handleProjectsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProgramsProjects(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProgramsProjects(fallbackProgramsProjects));
      },
    }
  );

  return {
    // Loading states
    isLoadingProgramsProjects: isLoadingProgramsProjects || !dataProgramsProjects,

    // Validating states
    isValidatingPrograms: isValidatingPrograms || !dataProgramsProjects,

    // Error states
    errorProgramsProjects,

    // Return value based on fetcher error value
    fetchFailed: !dataProgramsProjects || false,

    // Response data
    programsProjects,

    // Mutation
    mutateProgramsProjects,
  };
};

export default useProgramsProjects;
