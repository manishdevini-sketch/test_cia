'use client';

// packages
import useSWRMutation from 'swr/mutation';

// redux
import { useDispatch } from 'react-redux';
import { setErrorCIBatchDelete } from 'src/redux/slices/changeImpact';

// utils
import postRequest from 'src/utils/postRequest';

// config
import config from '@/config';

// routes
import { PATH_API } from 'src/routes/paths';

const useProjectChangeImpactsBatchDelete = () => {
  const dispatch = useDispatch();
  const { trigger: ciBatchDelete, isMutating: isLoadingCIBatchDelete } = useSWRMutation(
    `${config.apiBaseUrl}${PATH_API.backendCI}/v2/batch-delete`,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorCIBatchDelete(null));
      },
      onError: (res) => {
        dispatch(setErrorCIBatchDelete(res?.error || res?.data));
      },
    }
  );

  return {
    // Loading states
    isLoadingCIBatchDelete,

    // Response data
    ciBatchDelete,
  };
};

export default useProjectChangeImpactsBatchDelete;
