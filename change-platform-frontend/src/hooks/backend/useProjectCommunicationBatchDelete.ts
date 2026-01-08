'use client';

// packages
import useSWRMutation from 'swr/mutation';

// redux
import { useDispatch } from 'react-redux';
import { setErrorCommsBatchDelete } from 'src/redux/slices/communication';

// utils
import postRequest from 'src/utils/postRequest';

// config
import config from '@/config';

// routes
import { PATH_API } from 'src/routes/paths';

const useProjectCommunicationBatchDelete = (projectId: string) => {
  const dispatch = useDispatch();
  const { trigger: ceBatchDelete, isMutating: isLoadingCommsBatchDelete } = useSWRMutation(
    projectId ? `${config.apiBaseUrl}${PATH_API.backendComms}/v1/bulk-delete` : null,
    postRequest,
    {
      onSuccess: () => {
        dispatch(setErrorCommsBatchDelete(null));
      },
      onError: (res) => {
        dispatch(setErrorCommsBatchDelete(res?.error || res?.data));
      },
    }
  );

  return {
    // Loading states
    isLoadingCommsBatchDelete,

    // Response data
    ceBatchDelete,
  };
};

export default useProjectCommunicationBatchDelete;
