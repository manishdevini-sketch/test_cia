'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setCIProjectInsights, setErrorCIProjectInsights } from 'src/redux/slices/changeImpact';

// fallbackimport
import { ciFallbackProgramProjectInsights } from 'src/fallback/cmp/changeImpacts';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// config
import config from '@/config';

// validator
import {
  CIProgramProjectInsightSchemas,
  CIProjectInsightCards,
} from 'src/validator/change-impacts';

// routes
import { PATH_API } from 'src/routes/paths';

const useProjectCIInsights = (projectId: string) => {
  const {
    ciProjectInsights,
    errorCIProjectInsights,

    ciInsightMonthName,
  } = useSelector((state: TRootState) => state.changeImpact);
  const dispatch = useDispatch();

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
  const {
    mutate: mutateProjectCIInsights,
    isLoading: isLoadingCIInsights,
    isValidating: isValidatingCIInsights,
  } = useSWR(
    projectId
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v4/insights?id=${projectId}&level=PROJECT&type=changeimpact&category=highestCI&period=${cleanedMonthName}`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: CIProjectInsightCards }) =>
        handleSuccessfulApiResponse(
          res.data,
          setCIProjectInsights,
          CIProgramProjectInsightSchemas,
          handleProgramInsightsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorCIProjectInsights(res?.error?.toString() || 'Fetching failed'));
        dispatch(setCIProjectInsights(ciFallbackProgramProjectInsights));
      },
    }
  );

  return {
    // Loading states
    isLoadingCIInsights,

    // Validating states
    isValidatingCIInsights,

    // Error states
    errorCIProjectInsights,

    // Response data
    ciProjectInsights,

    // mutation
    mutateProjectCIInsights,
  };
};

export default useProjectCIInsights;
