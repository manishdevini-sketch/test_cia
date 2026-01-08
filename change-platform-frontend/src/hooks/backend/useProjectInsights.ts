'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setErrorProjectInsights, setProjectInsights } from 'src/redux/slices/project';

// fallback
import { fallbackProjectInsights } from 'src/fallback/cmp/projects';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import { ProjectInsight, ProjectInsightSchema } from 'src/validator/project';

// paths
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

const useProjectInsights = (projectId?: string) => {
  const dispatch = useDispatch();
  const { projectInsights, errorProjectInsights } = useSelector(
    (state: TRootState) => state.project
  );

  const handleProjectInsightsParseError = (error) => {
    dispatch(
      setErrorProjectInsights(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    dispatch(setProjectInsights(fallbackProjectInsights));
  };
  const {
    mutate: _mutateProjectInsights,
    isLoading: isLoadingProjectInsights,
    isValidating: isValidatingProjectInsights,
  } = useSWR(
    projectId
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/insights?id=${projectId}&level=PROJECT&type=project`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProjectInsight }) =>
        handleSuccessfulApiResponse(
          res.data,
          setProjectInsights,
          ProjectInsightSchema,
          handleProjectInsightsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProjectInsights(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProjectInsights(fallbackProjectInsights));
      },
    }
  );

  return {
    // Response data
    projectInsights,

    // Loading states
    isLoadingProjectInsights,

    // Error states
    errorProjectInsights,

    // Validating states
    isValidatingProjectInsights,
  };
};

export default useProjectInsights;
