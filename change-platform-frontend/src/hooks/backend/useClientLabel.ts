'use client';

// packages
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setClientLabel, setErrorClientLabel } from 'src/redux/slices/clientLabel';

// fallbackimport
import { fallbackClientLabel } from 'src/fallback/cmp/clientLabel';

// utils
import postRequest from 'src/utils/postRequest';
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// validator
import { ClientLabelData, clientLabelSchema } from 'src/validator/client-label';

// routes
import { PATH_API } from 'src/routes/paths';

// hooks
import useAuth from 'src/hooks/useAuth';

// config
import config from '@/config';

const useClientLabel = () => {
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;
  const dispatch = useDispatch();

  // State
  const { clientLabel, errorClientLabel } = useSelector((state: TRootState) => state.clientLabel);

  // client label data
  const handleReferenceDataParseError = (error) => {
    setErrorClientLabel(
      dispatch(error?.message?.toString() || error.toString() || 'Validation failed')
    );
    setClientLabel(fallbackClientLabel);
  };

  const clientLabelAPI = clientUId
    ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v1/client-labels?clientId=${clientUId}`
    : null;

  const {
    mutate: mutateClientLabel,
    isLoading: isLoadingClientLabel,
    isValidating: isValidatingClientLabel,
  } = useSWR(clientLabelAPI, fetcher, {
    revalidateOnFocus: false,
    onSuccess: (res: { success: boolean; data: ClientLabelData }) =>
      handleSuccessfulApiResponse(
        res.data,
        setClientLabel,
        clientLabelSchema,
        handleReferenceDataParseError,
        dispatch
      ),
    onError: (res: { success: boolean; error: string }) => {
      dispatch(setErrorClientLabel(res.error?.toString() || 'Fetching failed'));
      dispatch(setClientLabel(fallbackClientLabel));
    },
  });

  /**
   * API Mutation Requests
   */
  //
  // const updateClientLabel = async (payload) => {
  //   await updateClientLabelTrigger({
  //     "clientId": clientUId,
  //     ...payload
  //   })
  // }

  const { trigger: updateClientLabelTrigger, isMutating: isLoadingUpdateClientLabel } =
    useSWRMutation(`${config.apiBaseUrl}${PATH_API.backendAdmin}/v2/client-labels`, postRequest, {
      onError: (res) => {
        dispatch(setErrorClientLabel(res.error?.toString() || 'Fetching failed'));
      },
    });

  const updateClientLabel = async (payload) => {
    try {
      const response = await updateClientLabelTrigger({
        clientId: clientUId,
        ...payload,
      });
      return response;
    } catch (error) {
      return error;
    }
  };
  return {
    // Loading states
    isLoadingClientLabel,

    // Validating states
    isValidatingClientLabel,

    // Error States
    errorClientLabel,

    // Response data
    clientLabel,

    updateClientLabel,
    isLoadingUpdateClientLabel,
    // mutation
    mutateClientLabel,
  };
};

export default useClientLabel;
