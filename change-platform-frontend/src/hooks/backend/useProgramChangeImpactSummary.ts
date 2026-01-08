'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setCISummary, setErrorCISummary } from 'src/redux/slices/changeImpact';

// fallbackimport
import { ciSummaryFallback } from 'src/fallback/cmp/changeImpacts';

// utils

import { postFetcher } from 'src/utils/postFetcher';

// config
import config from '@/config';

// validator
import { ProgramCISummary } from 'src/validator/change-impacts';

// routes
import { PATH_API } from 'src/routes/paths';

// types
import { LevelType } from 'src/@types/global';
import { DataPayloadProps } from 'src/@types/organizationFilters';

const useProgramChangeImpactSummary = (
  programId: string,
  dataPayLoad?: DataPayloadProps,
  perceptionDataPayload?: DataPayloadProps
) => {
  const LEVEL = LevelType.PROGRAM;
  const TYPE = 'changeimpact';
  const dispatch = useDispatch();

  const {
    errorCISummary,

    overAllCISummary,
  } = useSelector((state: TRootState) => state.changeImpact);

  const { programChangeImpactTable, errorProgramChangeImpactTable } = useSelector(
    (state: TRootState) => state.programChangeImpact
  );

  const ciSummaryOptions = {
    workstreamIds: dataPayLoad?.workstreams ?? [],
    level04Ids: dataPayLoad?.stakeholders ?? [],
    location1Ids: dataPayLoad?.location1 ?? [],
    location2Ids: dataPayLoad?.location2 ?? [],
    location3Ids: dataPayLoad?.location3 ?? [],
    businessProcessLevel1Ids: dataPayLoad?.bph1 ?? [],
    businessProcessLevel2Ids: dataPayLoad?.bph2 ?? [],
    businessProcessLevel3Ids: dataPayLoad?.bph3 ?? [],
    level01Ids: dataPayLoad?.level01Ids ?? [],
    level02Ids: dataPayLoad?.level02Ids ?? [],
    level03Ids: dataPayLoad?.level03Ids ?? [],
  };

  const ciSummaryRequestBody = { ids: programId, level: LEVEL, ...ciSummaryOptions };
  const ciSummaryAPI = `${config.apiBaseUrl}${PATH_API.backendCI}/v5/summary`;
  const {
    mutate: _mutateCISummary,
    isLoading: isLoadingCISummary,
    isValidating: isValidatingCISummary,
  } = useSWR(
    programId ? { url: ciSummaryAPI, requestBody: { ...ciSummaryRequestBody } } : null,
    ({ url, requestBody }) => postFetcher(url, requestBody),
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProgramCISummary }) => {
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
  };
};

export default useProgramChangeImpactSummary;
