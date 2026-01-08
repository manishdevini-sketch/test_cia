// packages
import useSWRMutation from 'swr/mutation';

// config
import config from '@/config';

// redux
import {
  setDeleteReassignStakeholder,
  setDeleteValidationStakeholder,
  setErrorDeleteReassignStakeholder,
  setErrorDeleteStakeholder,
  setErrorDeleteValidationStakeholder,
} from 'src/redux/slices/stakeholder';
import { dispatch } from 'src/redux/store';

// utils
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';
import { postFetcher } from 'src/utils/postFetcher';

// validator
import {
  StakeholderDeleteReassign,
  StakeholderDeleteReassignSchema,
  StakeholderDeleteValidation,
  StakeholderDeleteValidationSchema,
} from 'src/validator/stakeholder';

// routes
import { PATH_API } from 'src/routes/paths';

// fallback
import {
  fallbackStakeholderDeleteReassign,
  fallbackStakeholderDeleteValidation,
} from 'src/fallback/cmp/stakeholder';

const useProjectStakeholderDelete = (
  projectId: string,
  stakeholderId: string,
  newStakeholderId?: string
) => {
  // Delete Stakeholder
  const { trigger: deleteStakeholder, isMutating: isLoadingDeleteStakeholder } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v1/delete?type=delete`,
    (url) => postFetcher(url, { projectId, stakeholderId }),
    {
      onSuccess: () => {
        dispatch(setErrorDeleteStakeholder(null));
      },
      onError: (res) => {
        dispatch(setErrorDeleteStakeholder(res?.error || res?.data));
      },
    }
  );
  // Delete Validation Stakeholder
  const handleStakeholderDeleteValidationParseError = (error) => {
    setErrorDeleteValidationStakeholder(
      dispatch(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    setDeleteValidationStakeholder(fallbackStakeholderDeleteValidation);
  };

  const { trigger: deleteValidationStakeholder, isMutating: isLoadingValidateStakeholder } =
    useSWRMutation(
      `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v1/delete?type=validation`,
      (url) => postFetcher(url, { projectId, stakeholderId }),
      {
        onSuccess: (res: { success: boolean; data: StakeholderDeleteValidation }) =>
          handleSuccessfulApiResponse(
            res.data,
            setDeleteValidationStakeholder,
            StakeholderDeleteValidationSchema,
            handleStakeholderDeleteValidationParseError,
            dispatch
          ),
        onError: (res: { success: boolean; error: string }) => {
          dispatch(setErrorDeleteValidationStakeholder(res.error?.toString() || 'Fetching failed'));
        },
      }
    );

  // Delete Reassign Stakeholder
  const handleStakeholderDeleteReassignParseError = (error) => {
    setErrorDeleteReassignStakeholder(
      dispatch(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    setDeleteReassignStakeholder(fallbackStakeholderDeleteReassign);
  };

  const { trigger: deleteReassignStakeholder, isMutating: isLoadingReassignStakeholder } =
    useSWRMutation(
      `${config.apiBaseUrl}${PATH_API.backendStakeholder}/v1/delete?type=reassign`,
      (url) =>
        postFetcher(url, {
          projectId,
          stakeholderId,
          newStakeholderId,
        }),
      {
        onSuccess: (res: { success: boolean; data: StakeholderDeleteReassign }) =>
          handleSuccessfulApiResponse(
            res.data,
            setDeleteReassignStakeholder,
            StakeholderDeleteReassignSchema,
            handleStakeholderDeleteReassignParseError,
            dispatch
          ),
        onError: (res: { success: boolean; error: string }) => {
          dispatch(setErrorDeleteReassignStakeholder(res.error?.toString() || 'Fetching failed'));
        },
      }
    );

  return {
    // Loading states
    isLoadingValidateStakeholder,
    isLoadingDeleteStakeholder,
    isLoadingReassignStakeholder,

    // Mutation
    deleteValidationStakeholder,
    deleteStakeholder,
    deleteReassignStakeholder,
  };
};

export default useProjectStakeholderDelete;
