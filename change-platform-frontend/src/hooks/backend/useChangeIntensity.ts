'use client';

// react
import { useState } from 'react';

// packages
import useSWR from 'swr';

// utils
import fetcher from 'src/utils/fetcher';
import { IChangeIntensity } from 'src/@types/metricsPanel/changeIntensity';

// hooks
import useAuth from 'src/hooks/useAuth';

const useChangeIntensity = ({ periodType, pastPeriods, futurePeriods }) => {
  const { clientInfo } = useAuth();

  const clientId = clientInfo?.clientId;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [response, setResponse] = useState<IChangeIntensity>();

  const { isLoading, isValidating, error } = useSWR(
    clientId
      ? `/cid/v1/change-intensity?clientId=${clientId}&periodType=${periodType}&pastPeriods=${pastPeriods}&futurePeriods=${futurePeriods}`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onSuccess: (res: any) => {
        const copyResponse = { ...res };

        copyResponse.period = copyResponse?.period?.map((per) => {
          const perCopy = { ...per };
          perCopy.averageChangeIntensity =
            per.averageChangeIntensity === null ? 0 : per.averageChangeIntensity;
          return perCopy;
        });

        setResponse(copyResponse);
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

export default useChangeIntensity;
