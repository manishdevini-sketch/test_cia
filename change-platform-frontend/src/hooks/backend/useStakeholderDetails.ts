'use client';

// Packages
import useSWR from 'swr';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setStakeholderDetails, setErrorStakeholderDetails } from 'src/redux/slices/stakeholder';

// Fallback
import { fallbackStakeholderDetails } from 'src/fallback/cmp/stakeholder';

// Utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// Validator
import { StakeholderDetailsSchema, StakeholderDetails } from 'src/validator/stakeholder';

// Routes & Config
import { PATH_API } from 'src/routes/paths';
import config from '@/config';

const useStakeholderDetails = (stakeholderId) => {
  const dispatch = useDispatch();

  // State
  const { stakeholderDetails, errorStakeholderDetails } = useSelector(
    (state: TRootState) => state.stakeholder
  );

  const endpoint = `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v1/${stakeholderId}/details`;

  const onSuccessfunc = (res: { success: boolean; data: StakeholderDetails }) => {
    handleSuccessfulApiResponse(
      res.data,
      setStakeholderDetails,
      StakeholderDetailsSchema,
      (error) => {
        dispatch(
          setErrorStakeholderDetails(
            error?.message?.toString() || error.toString() || 'Validation failed'
          )
        );
        dispatch(setStakeholderDetails(fallbackStakeholderDetails));
      },
      dispatch
    );
  };

  const {
    mutate: _mutateStakeholderDetails,
    isLoading: isLoadingStakeholderDetails,
    isValidating: isValidatingStakeholderDetails,
  } = useSWR(stakeholderId ? endpoint : null, fetcher, {
    revalidateOnFocus: false,
    onSuccess: onSuccessfunc,
    onError: (res: { success: boolean; error: string }) => {
      dispatch(setErrorStakeholderDetails(res.error?.toString() || 'Fetching failed'));
      dispatch(setStakeholderDetails(fallbackStakeholderDetails));
    },
  });

  return {
    // Loading and validating states
    isLoadingStakeholderDetails,
    isValidatingStakeholderDetails,

    // Error State
    errorStakeholderDetails,

    // Response data
    stakeholderDetails,
  };
};

export default useStakeholderDetails;
