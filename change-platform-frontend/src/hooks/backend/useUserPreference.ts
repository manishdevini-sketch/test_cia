/* eslint-disable no-console */

'use client';

// routes
import { PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// Auth
import useSWRMutation from 'swr/mutation';
import { TRootState } from 'src/redux/rootReducer';
import { useSelector } from 'react-redux';
import { postFetcher } from 'src/utils/postFetcher';

const useUserPreference = () => {
  const userPreferenceTableDataItem = useSelector((state: TRootState) => state.userPreferenceTable);
  const { trigger: presistUserPreference, isMutating: isLoadingPresistUserPreference } =
    useSWRMutation(
      `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/user-table-preference`,
      (url) => postFetcher(url, userPreferenceTableDataItem?.userPreferenceTableData || {}),
      {
        onSuccess: () => {
          console.log('presistUserPreference success');
        },
        onError: (res) => {
          console.log('presistUserPreference onError', res?.error);
        },
      }
    );

  return {
    presistUserPreference,
    isLoadingPresistUserPreference,
  };
};

export default useUserPreference;
