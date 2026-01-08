'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setReferenceData, setErrorReferenceData } from 'src/redux/slices/referenceData';

// fallbackimport
import { fallbackReferenceData } from 'src/fallback/cmp/referenceData';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import { ReferenceData, ReferenceDataSchema } from 'src/validator/referenceData';

// routes
import { PATH_API } from 'src/routes/paths';

// hooks
import useAuth from 'src/hooks/useAuth';

// config
import config from '@/config';

type TUseReferenceData = {
  projectId?: string;
  programId?: string;
  pageType?: string;
} & (
  | {
      projectId: string;
    }
  | {
      programId: string;
    }
);

const useReferenceData = ({ projectId, programId, pageType = '' }: TUseReferenceData) => {
  if (!projectId && !programId) {
    setReferenceData(fallbackReferenceData);
  }

  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;
  const isProjectLevel = !!projectId;
  const levelId = isProjectLevel ? projectId : programId;
  const level = isProjectLevel ? 'PROJECT' : 'PROGRAM';

  const dispatch = useDispatch();

  // State
  const { referenceData, errorReferenceData } = useSelector(
    (state: TRootState) => state.referenceData
  );

  // reference data
  const handleReferenceDataParseError = (error) => {
    setErrorReferenceData(
      dispatch(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    setReferenceData(fallbackReferenceData);
  };

  const referenceDataAPI =
    level && levelId && clientUId
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v5/master-data?clientId=${clientUId}&level=${level}&id=${levelId}&pageType=${pageType}`
      : null;

  const {
    mutate: mutateReferenceData,
    isLoading: isLoadingReferenceData,
    isValidating: isValidatingReferenceData,
  } = useSWR(referenceDataAPI, fetcher, {
    revalidateOnFocus: false,
    onSuccess: (res: { success: boolean; data: ReferenceData }) =>
      handleSuccessfulApiResponse(
        res.data,
        setReferenceData,
        ReferenceDataSchema,
        handleReferenceDataParseError,
        dispatch
      ),
    onError: (res: { success: boolean; error: string }) => {
      dispatch(setErrorReferenceData(res.error?.toString() || 'Fetching failed'));
      dispatch(setReferenceData(fallbackReferenceData));
    },
  });
  const getLevel04Locations = (leve04Id) => {
    const get04Location =
      referenceData &&
      referenceData.shgMapping &&
      referenceData?.shgMapping.filter((item) => leve04Id.includes(item?.id));
    return get04Location && get04Location.map((item) => item.locations).flat();
  };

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

    // orgLevels
    orgLevels: referenceData?.orgLevels || [],
    getLevel04Locations,
  };
};

export default useReferenceData;
