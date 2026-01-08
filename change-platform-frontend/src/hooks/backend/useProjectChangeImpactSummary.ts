'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setErrorCISummary, setCISummary } from 'src/redux/slices/changeImpact';

// fallbackimport
import { ciSummaryFallback } from 'src/fallback/cmp/changeImpacts';

// utils
import { postFetcher } from 'src/utils/postFetcher';

// config
import config from '@/config';

// validator
import { ProjectCISummary } from 'src/validator/change-impacts';

// routes
import { PATH_API } from 'src/routes/paths';

// types
import { DataPayloadProps } from 'src/@types/organizationFilters';

const useProjectChangeImpactSummary = (
  projectId: string,
  changeImpactId?: string,
  dataPayload?: DataPayloadProps
) => {
  const {
    errorCISummary,

    overAllCISummary,
  } = useSelector((state: TRootState) => state.changeImpact);
  const dispatch = useDispatch();

  const handleCISummaryError = (error) => {
    dispatch(setErrorCISummary(error?.message.toString() || 'Validation failed'));
    dispatch(setCISummary(ciSummaryFallback));
  };
  const ciSummaryOptions = {
    workstreamIds: dataPayload?.workstreams ?? [],
    level04Ids: dataPayload?.stakeholders ?? [],
    location1Ids: dataPayload?.location1 ?? [],
    location2Ids: dataPayload?.location2 ?? [],
    location3Ids: dataPayload?.location3 ?? [],
    businessProcessLevel1Ids: dataPayload?.bph1 ?? [],
    businessProcessLevel2Ids: dataPayload?.bph2 ?? [],
    businessProcessLevel3Ids: dataPayload?.bph3 ?? [],
    level01Ids: dataPayload?.level01Ids ?? [],
    level02Ids: dataPayload?.level02Ids ?? [],
    level03Ids: dataPayload?.level03Ids ?? [],
  };

  const ciSummaryRequestBody = { ids: projectId, level: 'PROJECT', ...ciSummaryOptions };
  const projectCISummaryApi = `${config.apiBaseUrl}${PATH_API.backendCI}/v5/summary`;

  const {
    mutate: mutateProjectCISummary,
    isLoading: isLoadingCISummary,
    isValidating: isValidatingCISummary,
  } = useSWR(
    projectId ? { url: projectCISummaryApi, requestBody: { ...ciSummaryRequestBody } } : null,
    ({ url, requestBody }) => postFetcher(url, requestBody),
    {
      errorRetryCount: 0,
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProjectCISummary }) => {
        dispatch(setErrorCISummary(''));
        dispatch(setCISummary(res.data));
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCISummary(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCISummary(ciSummaryFallback));
      },
    }
  );

  return {
    // Loading states

    isLoadingCISummary,

    // Validating states

    isValidatingCISummary,

    // Error states

    errorCISummary,

    // Response data

    overAllCISummary,

    // mutation

    mutateProjectCISummary,
  };
};

export default useProjectChangeImpactSummary;
