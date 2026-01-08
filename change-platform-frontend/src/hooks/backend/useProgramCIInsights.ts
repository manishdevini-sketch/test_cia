'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setCIProgramInsights, setErrorCIProgramInsights } from 'src/redux/slices/changeImpact';

// fallbackimport
import { ciFallbackProgramInsights } from 'src/fallback/cmp/changeImpacts';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// config
import config from '@/config';

// validator
import {
  CIProgramInsightSchemas,
  CIProgramInsights,
  CIStakeholderGroupApiBaseSchema as ProgramCIStakeholderGroupSchema,
} from 'src/validator/change-impacts';

// routes
import { PATH_API } from 'src/routes/paths';

// types
import { LevelType } from 'src/@types/global';

const useProgramCIInsights = (programId: string) => {
  const LEVEL = LevelType.PROGRAM;
  const TYPE = 'changeimpact';
  const dispatch = useDispatch();

  const { ciProgramInsights, errorCIProgramInsights, ciInsightMonthName } = useSelector(
    (state: TRootState) => state.changeImpact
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

  const {
    mutate: mutateProgramInsights,
    isLoading: isLoadingCIInsights,
    isValidating: isValidatingCIInsights,
  } = useSWR(
    programId
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v4/insights?id=${programId}&level=${LEVEL}&type=${TYPE}&category=highestCI&period=${cleanedMonthName}`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: CIProgramInsights }) =>
        handleSuccessfulApiResponse(
          res.data,
          setCIProgramInsights,
          CIProgramInsightSchemas,
          handleProgramInsightsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCIProgramInsights(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCIProgramInsights(ciFallbackProgramInsights));
      },
    }
  );

  return {
    // Loading states
    isLoadingCIInsights,

    // Validating states
    isValidatingCIInsights,

    // Error states
    errorCIProgramInsights,

    // Response data
    ciProgramInsights,

    // mutation
    mutateProgramInsights,
  };
};

export default useProgramCIInsights;
