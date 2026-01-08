'use client';

// react
import { useState } from 'react';

// packages
import useSWR from 'swr';

// utils
import fetcher from 'src/utils/fetcher';
import { IChangeImpactComms } from 'src/@types/metricsPanel/changeImpactComms';

// hooks
import useAuth from 'src/hooks/useAuth';

const useCommunications = () => {
  const { clientInfo } = useAuth();

  const clientId = clientInfo?.clientId;

  const [response, setResponse] = useState<IChangeImpactComms>();

  const { isLoading, isValidating, error } = useSWR(
    clientId ? `/cid/v1/communications-summary?clientId=${clientId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: IChangeImpactComms) => {
        setResponse(res);
      },
    }
  );

  return {
    response,
    error,
    isLoading,
    isValidating,
  };
};

export default useCommunications;
