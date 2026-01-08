'use client';

import { useState } from 'react';

// packages
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setCIProjectInsights,
  setCIStakeholderGroupPerception,
  setChangeImpactsTable,
  setErrorCIProjectInsights,
  setErrorCIStakeholderGroupPerception,
  setErrorChangeImpactsTable,
  setErrorCreateChangeImpact,
  setErrorUpdateChangeImpact,
  setCIDetail,
  setErrorCIDetail,
  setChangeImpactTableConfig,
} from 'src/redux/slices/changeImpact';

// fallbackimport
import {
  ciFallbackDetail,
  ciFallbackProgramProjectInsights,
  ciFallbackTable,
  fallbackCIStakeholderGroupPerception,
} from 'src/fallback/cmp/changeImpacts';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { postFetcher } from 'src/utils/postFetcher';
import postRequest from 'src/utils/postRequest';

// config
import config from '@/config';

// validator
import {
  CIDetail,
  CIDetailApiSchema,
  ProjectCIStakeholderGroupSchema,
  ProjectCIStakeholderGroupPerception,
  ProjectCITable,
  ChangeImpactsTableSchema,
  CITableConfig,
} from 'src/validator/change-impacts';

// routes
import { PATH_API } from 'src/routes/paths';

// types
import { DataPayloadProps } from 'src/@types/organizationFilters';
import useProjectCIInsights from 'src/hooks/backend/useProjectCIInsights';

const useProjectChangeImpacts = (
  projectId: string,
  changeImpactId?: string,
  dataPayload?: DataPayloadProps,
  perceptionDataPayload?: DataPayloadProps
) => {
  const {
    ciDetail,
    ciProjectInsights,
    errorCIProjectInsights,
    changeImpactTable,
    errorChangeImpactTable,
    errorCIDownloadData,
    errorCISummary,
    ciStakeholderGroupPerception,
    errorCIStakeholderGroupPerception,
    overAllCISummary,
    errorCreateChangeImpact,
    errorUpdateChangeImpact,
    ciInsightMonthName,
  } = useSelector((state: TRootState) => state.changeImpact);
  const dispatch = useDispatch();

  const [responseCIDetail, setResponseCIDetail] = useState({
    people: {},
    process: {},
    technology: {},
    degreeOfImpactPeople: '',
    degreeOfImpactProcess: '',
    degreeOfImpactTechnology: '',
    aiGeneratedFields: [''],
  });

  // Change Impacts Detail
  const handleCIDetailParseError = (error) => {
    dispatch(
      setErrorCIDetail(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    dispatch(setCIDetail(ciFallbackDetail));
  };
  const {
    mutate: _mutateCIDetail,
    isLoading: isLoadingCIDetail,
    isValidating: isValidatingCIDetail,
  } = useSWR(
    changeImpactId
      ? `${config.apiBaseUrl}${PATH_API.backendCI}/v4/${changeImpactId}/details`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: CIDetail }) => {
        handleSuccessfulApiResponse(
          res.data,
          setCIDetail,
          CIDetailApiSchema,
          handleCIDetailParseError,
          dispatch
        );
        setResponseCIDetail({
          people: res.data?.people || {},
          process: res.data?.process || {},
          technology: res.data?.technology || {},
          degreeOfImpactPeople: res.data?.degreeOfImpactPeople || '',
          degreeOfImpactProcess: res.data?.degreeOfImpactProcess || '',
          degreeOfImpactTechnology: res.data?.degreeOfImpactTechnology || '',
          aiGeneratedFields: res.data.AIGeneratedFields || [],
        });
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCIDetail(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCIDetail(ciFallbackDetail));
      },
    }
  );

  const cleanedMonthName = encodeURIComponent(ciInsightMonthName);
  // ProgramProjectInsights - Change Impacts
  const handleProgramInsightsParseError = (error) => {
    dispatch(
      setErrorCIProjectInsights(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setCIProjectInsights(ciFallbackProgramProjectInsights));
  };

  // Change Impact Table
  const handleChangeImpactsTableGetError = (error) => {
    dispatch(setErrorChangeImpactsTable(error?.message.toString() || 'Validation failed'));
    dispatch(setChangeImpactsTable(ciFallbackTable));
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
    id: projectId,
    level: 'PROJECT',
    ...filterOptions,
  };

  const {
    mutate: mutateProjectCITable,
    isLoading: isLoadingChangeImpacts,
    isValidating: isValidatingChangeImpacts,
  } = useSWR(
    projectId ? changeImpactTableApi : null,
    () => postFetcher(changeImpactTableApi, changeImpactTableApiBody),
    {
      revalidateOnFocus: false,
      onSuccess: async (res: {
        success: boolean;
        data: ProjectCITable;
        tableConfig: CITableConfig;
      }) => {
        dispatch(setChangeImpactTableConfig(res.tableConfig));
        handleSuccessfulApiResponse(
          res.data,
          setChangeImpactsTable,
          ChangeImpactsTableSchema,
          handleChangeImpactsTableGetError,
          dispatch
        );
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorChangeImpactsTable(res?.error?.toString() || 'Fetching failed'));
        dispatch(setChangeImpactsTable(ciFallbackTable));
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

  const perceptionPayload = {
    ids: projectId,
    level: 'PROJECT',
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
    mutate: mutateProjectCIStakeholderPerc,
    isLoading: isLoadingCIStakeholderPerception,
    isValidating: isValidatingCIStakeholderPerception,
  } = useSWR(
    projectId ? { url: ciStakeholderPercApi, requestBody: { ...perceptionPayload } } : null,
    ({ url, requestBody }) => postFetcher(url, requestBody),
    {
      errorRetryCount: 0,
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProjectCIStakeholderGroupPerception }) => {
        handleSuccessfulApiResponse(
          res.data,
          setCIStakeholderGroupPerception,
          ProjectCIStakeholderGroupSchema,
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

  // Create Change Impact
  const { trigger: createChangeImpact, isMutating: isLoadingCreateChangeImpact } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendCI}/v5/create?projectId=${projectId}`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorCreateChangeImpact(null));
        mutateProjectCITable();
      },
      onError: (res) => {
        dispatch(setErrorCreateChangeImpact(res?.error || res?.data));
      },
    }
  );

  // Update change Impact
  const { trigger: updateChangeImpact, isMutating: isLoadingUpdateChangeImpact } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendCI}/v5/update?projectId=${projectId}&changeImpactId=${changeImpactId}`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorUpdateChangeImpact(null));
        mutateProjectCITable();
      },
      onError: (res) => {
        dispatch(setErrorUpdateChangeImpact(res?.error || res?.data));
      },
    }
  );

  const { mutateProjectCIInsights, isLoadingCIInsights, isValidatingCIInsights } =
    useProjectCIInsights(projectId);

  return {
    // Loading states
    isLoadingCIDetail,
    isLoadingCIInsights,
    isLoadingChangeImpacts,
    isLoadingCIStakeholderPerception,
    isLoadingCreateChangeImpact,
    isLoadingUpdateChangeImpact,

    // Validating states
    isValidatingCIDetail,
    isValidatingCIInsights,
    isValidatingChangeImpacts,
    isValidatingCIStakeholderPerception,

    // Error states
    errorCIProjectInsights,
    errorChangeImpactTable,
    errorCIDownloadData,
    errorCISummary,
    errorCIStakeholderGroupPerception,
    errorCreateChangeImpact,
    errorUpdateChangeImpact,

    // Response data
    ciDetail,
    ciProjectInsights,
    changeImpactTable,
    ciStakeholderGroupPerception,
    overAllCISummary,
    createChangeImpact,
    updateChangeImpact,

    // mutation
    mutateProjectCITable,
    mutateProjectCIStakeholderPerc,
    mutateProjectCIInsights,

    // db data for categpory and subcategory
    responseCIDetail,
  };
};

export default useProjectChangeImpacts;
