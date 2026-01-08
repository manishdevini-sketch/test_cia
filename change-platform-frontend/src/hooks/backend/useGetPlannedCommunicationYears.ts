'use client';

// packages
import useSWR from 'swr';

// redux
import { setErrorYears, setYears } from 'src/redux/slices/years';
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// routes
import { PATH_API } from 'src/routes/paths';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// config
import config from '@/config';

// validator
import { YearsData, YearDataSchema } from 'src/validator/years';

// fallback
import { fallbackYears } from 'src/fallback/cmp/years';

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

const useGetPlannedCommunicationYears = ({ projectId, programId }: TUseReferenceData) => {
  const dispatch = useDispatch();
  // State
  const { years, errorYears } = useSelector((state: TRootState) => state.years);
  // State
  const isProjectLevel = !!projectId;
  const levelId = isProjectLevel ? projectId : programId;
  const level = isProjectLevel ? 'PROJECT' : 'PROGRAM';

  const handleYearsParseError = (error) => {
    setErrorYears(dispatch(error?.message?.toString() || error.toString() || 'Validation failed'));
    setYears(fallbackYears);
  };

  const referenceDataAPI =
    level && levelId
      ? `${config.apiBaseUrl}${PATH_API.backendComms}/v1/get-planned-graph-years?level=${level}&id=${levelId}`
      : null;

  const {
    mutate: mutatePlannedCommsYearsData,
    isLoading: isLoadingPlannedCommsYearsData,
    isValidating: isValidatingPlannedCommsYearsData,
  } = useSWR(referenceDataAPI, fetcher, {
    revalidateOnFocus: false,
    onSuccess: (res: { success: boolean; data: YearDataSchema }) =>
      handleSuccessfulApiResponse(res.data, setYears, YearsData, handleYearsParseError, dispatch),
    onError: (res: { success: boolean; error: string }) => {
      dispatch(setErrorYears(res.error?.toString() || 'Fetching failed'));
      dispatch(setYears(fallbackYears));
    },
  });
  return {
    // Loading states
    isLoadingPlannedCommsYearsData,

    // Validating states
    isValidatingPlannedCommsYearsData,

    // mutation
    mutatePlannedCommsYearsData,

    years,

    errorYears,
  };
};

export default useGetPlannedCommunicationYears;
