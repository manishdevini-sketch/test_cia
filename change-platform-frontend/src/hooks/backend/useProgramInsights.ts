'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setErrorProgramInsights, setProgramInsights } from 'src/redux/slices/program';

// fallback
import { fallbackProgramInsights } from 'src/fallback/cmp/program';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import { ProgramInsight, ProgramInsightSchema } from 'src/validator/program';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

const useProgramInsights = (programId: string) => {
  const { programInsights, errorProgramInsights } = useSelector(
    (state: TRootState) => state.program
  );
  const dispatch = useDispatch();

  const handleProgramInsightsParseError = (error) => {
    dispatch(
      setErrorProgramInsights(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    dispatch(setProgramInsights(fallbackProgramInsights));
  };
  const {
    mutate: _mutateProgramInsights,
    isLoading: isLoadingProgramInsights,
    isValidating: isValidatingProgramInsights,
  } = useSWR(
    programId
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/insights?id=${programId}&level=PROGRAM&type=program`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: ProgramInsight }) =>
        handleSuccessfulApiResponse(
          res.data,
          setProgramInsights,
          ProgramInsightSchema,
          handleProgramInsightsParseError,
          dispatch
        ),
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setErrorProgramInsights(res?.error?.toString() || 'Fetching failed'));
        dispatch(setProgramInsights(fallbackProgramInsights));
      },
    }
  );

  return {
    // Loading states
    isLoadingProgramInsights,

    // Validating states
    isValidatingProgramInsights,

    // Error states
    errorProgramInsights,

    // Response data
    programInsights,
  };
};

export default useProgramInsights;
