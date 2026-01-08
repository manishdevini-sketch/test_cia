'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setErrorPlannedCommunications,
  setPlannedCommunications,
} from 'src/redux/slices/communication';

// utils
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { postFetcher } from 'src/utils/postFetcher';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// fallback
import { fallbackProjectPlannedCommunications } from 'src/fallback/cmp/plannedCommunications';

// validator
import {
  ProjectPlannedCommunications,
  ProjectPlannedCommunicationsSchema,
} from 'src/validator/communications/projectPlannedCommunications';
import { DataPayloadCommsPropsType } from 'src/validator/forms/communications';

const useProjectPlannedCommunications = (
  projectId: string,
  payload?: DataPayloadCommsPropsType
) => {
  const { plannedCommunications, errorPlannedCommunications } = useSelector(
    (state: TRootState) => state.communication
  );

  const dispatch = useDispatch();
  // Planned Communications
  const handlePlannedCommunicationsError = (error) => {
    dispatch(
      setErrorPlannedCommunications(
        error?.message?.toString() || error.toString() || 'Validation failed'
      )
    );
    dispatch(setPlannedCommunications(fallbackProjectPlannedCommunications));
  };

  const cePlannedCommsAPI = `${config.apiBaseUrl}${PATH_API.backendComms}/v4/planned-engagements`;

  const {
    mutate: mutateCEPlannedComms,
    isLoading: isLoadingCEPlannedComms,
    isValidating: isValidatingCEPlannedComms,
  } = useSWR(
    projectId && payload ? { url: cePlannedCommsAPI, requestBody: { ...payload } } : null,
    ({ url, requestBody }) => postFetcher(url, requestBody),
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProjectPlannedCommunications }) => {
        handleSuccessfulApiResponse(
          res.data,
          setPlannedCommunications,
          ProjectPlannedCommunicationsSchema,
          handlePlannedCommunicationsError,
          dispatch
        );
      },
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorPlannedCommunications(res?.error?.toString() || 'Fetching failed'));
        dispatch(setPlannedCommunications(fallbackProjectPlannedCommunications));
      },
    }
  );

  return {
    // Loading states
    isLoadingCEPlannedComms,

    // Validating States
    isValidatingCEPlannedComms,

    // Error states
    errorPlannedCommunications,

    // Response data
    plannedCommunications,

    // mutation
    mutateCEPlannedComms,
  };
};

export default useProjectPlannedCommunications;
