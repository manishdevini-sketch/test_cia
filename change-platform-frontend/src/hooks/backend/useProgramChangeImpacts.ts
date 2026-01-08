'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setCIProgramInsights,
  setCIStakeholderGroupPerception,
  setErrorCIProgramInsights,
  setErrorCIStakeholderGroupPerception,
  setProgramChangeImpactTableConfig,
} from 'src/redux/slices/changeImpact';
import {
  setProgramChangeImpactsTable,
  setErrorProgramChangeImpactsTable,
} from 'src/redux/slices/programChangeImpact';

// fallbackimport
import {
  ciFallbackProgramInsights,
  programCIFallbackTable,
  fallbackCIStakeholderGroupPerception,
} from 'src/fallback/cmp/changeImpacts';

// utils
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { postFetcher } from 'src/utils/postFetcher';

// config
import config from '@/config';

// validator
import {
  CITableConfig,
  ChangeImpactsTableSchema,
  ProgramCIStakeholderGroupPerception,
  CIStakeholderGroupApiBaseSchema as ProgramCIStakeholderGroupSchema,
  ProgramCITable,
} from 'src/validator/change-impacts';

// routes
import { PATH_API } from 'src/routes/paths';

// types
import { LevelType } from 'src/@types/global';
import { DataPayloadProps } from 'src/@types/organizationFilters';

// static
import useProgramCIInsights from 'src/hooks/backend/useProgramCIInsights';

const useProgramChangeImpacts = (
  programId: string,
  dataPayLoad?: DataPayloadProps,
  perceptionDataPayload?: DataPayloadProps
) => {
  const LEVEL = LevelType.PROGRAM;
  const TYPE = 'changeimpact';
  const dispatch = useDispatch();

  const {
    ciProgramInsights,
    errorCIProgramInsights,
    errorCISummary,
    ciStakeholderGroupPerception,
    errorCIStakeholderGroupPerception,
    overAllCISummary,
    errorCreateChangeImpact,
    errorUpdateChangeImpact,
    ciInsightMonthName,
  } = useSelector((state: TRootState) => state.changeImpact);

  const { programChangeImpactTable, errorProgramChangeImpactTable } = useSelector(
    (state: TRootState) => state.programChangeImpact
  );

  const cleanedMonthName = encodeURIComponent(ciInsightMonthName);

  // ProgramProjectInsights - Change Impacts
  const handleProgramInsightsParseError = (error) => {
    dispatch(
      setErrorCIProgramInsights(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setCIProgramInsights(ciFallbackProgramInsights));
  };

  // Change Impact Table
  const handleChangeImpactsTableGetError = (error) => {
    dispatch(setErrorProgramChangeImpactsTable(error?.message.toString() || 'Validation failed'));
    dispatch(setProgramChangeImpactsTable(programCIFallbackTable));
  };

  const changeImpactTableApi = `${config.apiBaseUrl}${PATH_API.backendCI}/v7/table`;

  const filterOptions = {
    level04Ids: [],
    workstreamIds: [],
    location1Ids: [],
    location2Ids: [],
    location3Ids: [],
    businessProcessLevel1Ids: [],
    businessProcessLevel2Ids: [],
    businessProcessLevel3Ids: [],
  };

  const changeImpactTableApiBody = {
    id: programId,
    level: LEVEL,
    ...filterOptions,
  };

  const {
    mutate: mutateProgramChangeImpactsTableGet,
    isLoading: isLoadingProgramChangeImpacts,
    isValidating: isValidatingProgramChangeImpacts,
  } = useSWR(
    programId ? changeImpactTableApi : null,
    () => postFetcher(changeImpactTableApi, changeImpactTableApiBody),
    {
      revalidateOnFocus: false,
      onSuccess: async (res: {
        success: boolean;
        data: ProgramCITable;
        tableConfig: CITableConfig;
      }) => {
        dispatch(setProgramChangeImpactTableConfig(res.tableConfig));
        handleSuccessfulApiResponse(
          res.data,
          setProgramChangeImpactsTable,
          ChangeImpactsTableSchema,
          handleChangeImpactsTableGetError,
          dispatch
        );
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProgramChangeImpactsTable(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProgramChangeImpactsTable(programCIFallbackTable));
      },
    }
  );

  // Change Impact - Stakeholder Group Perception
  const handleCIStakeholderPercError = (error) => {
    dispatch(
      setErrorCIStakeholderGroupPerception(error?.message.toString() || 'Validation failed')
    );
    dispatch(setCIStakeholderGroupPerception(fallbackCIStakeholderGroupPerception));
  };

  const payload = {
    ids: programId,
    level: 'PROGRAM',
    content: perceptionDataPayload?.content,
    channel: perceptionDataPayload?.channel,
    workstreamIds: perceptionDataPayload?.workstreams ?? [],
    level04Ids: perceptionDataPayload?.stakeholders ?? [],
    location1Ids: perceptionDataPayload?.location1 ?? [],
    location2Ids: perceptionDataPayload?.location2 ?? [],
    location3Ids: perceptionDataPayload?.location3 ?? [],
    businessProcessLevel1Ids: perceptionDataPayload?.bph1 ?? [],
    businessProcessLevel2Ids: perceptionDataPayload?.bph2 ?? [],
    businessProcessLevel3Ids: perceptionDataPayload?.bph3 ?? [],
    level01Ids: perceptionDataPayload?.level01Ids ?? [],
    level02Ids: perceptionDataPayload?.level02Ids ?? [],
    level03Ids: perceptionDataPayload?.level03Ids ?? [],
  };
  const ciStakeholderPercApi = `${config.apiBaseUrl}${PATH_API.backendCI}/v3/stakeholders-perceptions`;

  const {
    mutate: _mutateCIStakeholderPercGet,
    isLoading: isLoadingCIStakeholderPerception,
    isValidating: isValidatingCIStakeholderPerception,
  } = useSWR(
    programId ? { url: ciStakeholderPercApi, requestBody: { ...payload } } : null,
    ({ url, requestBody }) => postFetcher(url, requestBody),
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProgramCIStakeholderGroupPerception }) => {
        handleSuccessfulApiResponse(
          res.data,
          setCIStakeholderGroupPerception,
          ProgramCIStakeholderGroupSchema,
          handleCIStakeholderPercError,
          dispatch
        );
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCIStakeholderGroupPerception(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCIStakeholderGroupPerception(fallbackCIStakeholderGroupPerception));
      },
    }
  );

  const { mutateProgramInsights, isLoadingCIInsights, isValidatingCIInsights } =
    useProgramCIInsights(programId);

  return {
    // Loading states
    isLoadingCIInsights,
    isLoadingProgramChangeImpacts,

    isLoadingCIStakeholderPerception,

    // Validating states
    isValidatingCIInsights,
    isValidatingProgramChangeImpacts,
    isValidatingCIStakeholderPerception,

    // Error states
    errorCIProgramInsights,
    errorProgramChangeImpactTable,
    errorCISummary,
    errorCIStakeholderGroupPerception,
    errorCreateChangeImpact,
    errorUpdateChangeImpact,

    // Response data
    ciProgramInsights,
    programChangeImpactTable,
    ciStakeholderGroupPerception,
    overAllCISummary,

    // mutation
    mutateProgramChangeImpactsTableGet,
    mutateProgramInsights,
  };
};

export default useProgramChangeImpacts;
