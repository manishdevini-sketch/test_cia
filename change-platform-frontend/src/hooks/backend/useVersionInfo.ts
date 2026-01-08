'use client';

// react
import { useState, useEffect } from 'react';

// packages
import useSWR from 'swr';

// utils
import fetcher from 'src/utils/fetcher';
import { IReleaseInfoDetails, IReleaseInfoData } from 'src/@types/metricsPanel/changeImpactComms';

// notistack
import { useSnackbar } from 'notistack';

const useVersionInfo = () => {
  const [trigger, setTrigger] = useState(true);
  const [response, setResponse] = useState<IReleaseInfoData>();
  const { enqueueSnackbar } = useSnackbar();
  const { isLoading, isValidating, data } = useSWR(trigger ? `admin/v1/versions` : null, fetcher, {
    revalidateOnFocus: false, // Disable refetching on focus
    refreshInterval: 0, // Disable automatic re-fetching
    onSuccess: (res: IReleaseInfoDetails) => {
      setTrigger(false);
    },
    onError: (error) => {
      setTrigger(false);
      enqueueSnackbar(error.message, { variant: 'error' });
    },
  });

  useEffect(() => {
    if (data) {
      setResponse(data.data);
    }
  }, [data]);

  return {
    response,
    isLoading,
    isValidating,
  };
};

export default useVersionInfo;
