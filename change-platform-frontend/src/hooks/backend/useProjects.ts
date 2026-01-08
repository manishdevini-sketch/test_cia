'use client';

// react
import { useEffect, useState } from 'react';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setErrorProjects } from 'src/redux/slices/projects';

// fallback
import { fallbackProjects } from 'src/fallback/cmp/projects';

// constants
import { Status } from 'src/constants/projects';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import { ProjectOverview, ProjectOverviewArraySchema } from 'src/validator/project';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

const useProjects = (programId: string) => {
  const dispatch = useDispatch();
  const { errorProjects } = useSelector((state: TRootState) => state.projects);
  const [projects, setProjects] = useState<ProjectOverview[]>([]);

  /**
   * API Data Fetch Requests
   */
  // GetProjects
  const handleProjectsParseError = (error) => {
    dispatch(
      setErrorProjects(error?.message.toString() || error.toString() || 'Validation failed')
    );
    setProjects(fallbackProjects);
  };

  // intercept the projects array before validating and remap values to account for API response inconsistencies
  const remapInvalidProjectProperties = (project) => {
    const updatedProject = { ...project };
    // Re-map a Project's status to be 'Draft' if it is set to null in the API response
    if (updatedProject.status === null) {
      updatedProject.status = Status.Draft.toString();
    }
    return updatedProject;
  };

  const {
    // mutate() is necessary to be called when you do an update/mutation so it refetches
    mutate: mutateProjects,
    isLoading: isLoadingProjects,
    isValidating: isValidatingProjects,
    data,
  } = useSWR(
    programId
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v4/projects?programId=${programId}`
      : null,
    // a helper function for making API calls
    fetcher,
    {
      dedupingInterval: 10000,
      errorRetryCount: 0,
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: { projects: Array<ProjectOverview> } }) =>
        // a helper function for handling successful API responses
        handleSuccessfulApiResponse(
          res.data.projects.map(remapInvalidProjectProperties),
          setProjects,
          ProjectOverviewArraySchema,
          handleProjectsParseError,
          () => {}
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProjects(res?.error?.toString() || 'Fetching failed'));
        setProjects(fallbackProjects);
      },
    }
  );

  useEffect(() => {
    setProjects(data?.data?.projects || fallbackProjects);
  }, [data]);

  return {
    // Loading states
    isLoadingProjects,

    // Validating states
    isValidatingProjects,

    // Error states
    errorProjects,

    // Response data
    projects,

    // mutation
    mutateProjects,
  };
};

export default useProjects;
