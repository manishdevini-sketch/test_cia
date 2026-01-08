'use client';

// packages
import useSWR from 'swr';

// fallbackimport
import { fallbackReferenceData } from 'src/fallback/cmp/referenceData';

// utils
import fetcher from 'src/utils/fetcher';

// validator
import { ReferenceData, ReferenceDataSchema } from 'src/validator/referenceData';

// routes
import { PATH_API } from 'src/routes/paths';

// hooks
import useAuth from 'src/hooks/useAuth';

// config
import config from '@/config';
import { useState } from 'react';

type TUseReferenceData = {
  projectId?: string;
  programId?: string;
} & (
  | {
      projectId: string;
    }
  | {
      programId: string;
    }
);

/**
 * Custom hook for fetching master data without relying on a Redux reducer.
 *
 * @param {TUseReferenceData} options - The options for fetching reference data.
 * @param {string} options.projectId - The ID of the project.
 * @param {string} options.programId - The ID of the program.
 *
 * @returns {Object} - An object containing the loading, validating, error, and response states, as well as the mutation function.
 */
const useMasterData = ({ projectId, programId }: TUseReferenceData) => {
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;
  const isProjectLevel = !!projectId;
  const levelId = isProjectLevel ? projectId : programId;
  const level = isProjectLevel ? 'PROJECT' : 'PROGRAM';

  const [errorReferenceData, setErrorReferenceData] = useState<string>('');
  const [referenceData, setReferenceData] = useState<ReferenceData>(fallbackReferenceData);

  const handleReferenceDataParseError = (error: Error) => {
    setErrorReferenceData(error?.message?.toString() || error.toString() || 'Validation failed');
    setReferenceData(fallbackReferenceData);
  };

  const referenceDataAPI =
    level && levelId && clientUId
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/master-data?clientId=${clientUId}&level=${level}&id=${levelId}`
      : null;

  const {
    mutate: mutateReferenceData,
    isLoading: isLoadingReferenceData,
    isValidating: isValidatingReferenceData,
  } = useSWR(referenceDataAPI, fetcher, {
    revalidateOnFocus: false,
    onSuccess: (res: { success: boolean; data: ReferenceData }) => {
      try {
        const parseData = ReferenceDataSchema.parse(res.data);
        setReferenceData(parseData);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error:', error);
        handleReferenceDataParseError(error);
      }
    },

    onError: (res: { success: boolean; error: string }) => {
      setErrorReferenceData(res.error?.toString() || 'Fetching failed');
      setReferenceData(fallbackReferenceData);
    },
  });

  return {
    // Loading states
    isLoadingReferenceData,

    // Validating states
    isValidatingReferenceData,

    // Error States
    errorReferenceData,

    // Response data
    referenceData,

    // mutation
    mutateReferenceData,
  };
};

export default useMasterData;
