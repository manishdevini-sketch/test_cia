'use client';

// packages
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setErrorCreateProject,
  setErrorProject,
  setErrorUpdateProject,
  setProject,
} from 'src/redux/slices/project';

// fallback
import { fallbackProject } from 'src/fallback/cmp/projects';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import postRequest from 'src/utils/postRequest';

// validator
import { Project, ProjectSchema } from 'src/validator/project';

// paths
import { PATH_API, PATH_PAGE } from 'src/routes/paths';

// router
import { useRouter } from 'next/navigation';

// config
import config from '@/config';

const useProject = (programId: string, projectId?: string) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { project, errorProject, errorCreateProject, errorUpdateProject } = useSelector(
    (state: TRootState) => state.project
  );

  /**
   * API Data Fetch Requests
   */
  // Get Project by ID
  const handleProjectParseError = (error) => {
    dispatch(setErrorProject(error?.message || error || 'Validation failed'));
    dispatch(setErrorProject(fallbackProject));
  };

  const {
    mutate: _mutateProjectDetail,
    isLoading: isLoadingProject,
    isValidating: isValidatingProject,
  } = useSWR(
    projectId ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/projects/${projectId}` : null,
    // a helper function for making API calls
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: Project }) =>
        // a helper function for handling successful API responses
        handleSuccessfulApiResponse(
          res.data,
          setProject,
          ProjectSchema,
          handleProjectParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProject(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProject(fallbackProject));
      },
    }
  );

  /**
   * API Mutation Requests
   */
  //
  const { trigger: updateProject, isMutating: isLoadingUpdateProject } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/edit-project?programId=${programId}&projectId=${projectId}`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorUpdateProject(null));
        _mutateProjectDetail();
      },
      onError: (res) => {
        dispatch(setErrorUpdateProject(res?.error || res?.data));
      },
    }
  );

  const { trigger: createProject, isMutating: isLoadingCreateProject } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/create-project`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorCreateProject(null));
        _mutateProjectDetail();
      },
      onError: (res) => {
        dispatch(setErrorCreateProject(res?.error || res?.data));
      },
    }
  );

  // Check conditions and redirect to 404 if necessary
  if (!isLoadingProject && !isValidatingProject && errorProject) {
    router.push(PATH_PAGE.page404);
  }

  return {
    // Response data
    project,
    updateProject,
    createProject,

    // Loading states
    isLoadingCreateProject,
    isLoadingUpdateProject,
    isLoadingProject,

    // Error states
    errorProject,
    errorCreateProject,
    errorUpdateProject,

    // Validating states
    isValidatingProject,
  };
};

export default useProject;
