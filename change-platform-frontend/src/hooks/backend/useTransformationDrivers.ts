'use client';

// react
import { useState } from 'react';

// packages
import useSWR from 'swr';

// utils
import fetcher from 'src/utils/fetcher';
import {
  ITransformationDrivers,
  ITransformationDriversResponse,
} from 'src/@types/metricsPanel/transformationDrivers';

// hooks
import useAuth from 'src/hooks/useAuth';

const useTransformationDrivers = () => {
  const { clientInfo } = useAuth();

  const clientId = clientInfo?.clientId;

  const [response, setResponse] = useState<ITransformationDrivers>();

  const { isLoading, isValidating, error } = useSWR(
    clientId ? `/cid/v1/transformation-drivers?clientId=${clientId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: ITransformationDriversResponse) => {
        const noData = {
          responseRate: '',
          surveyDate: '',
          onTrack: { yes: '', no: '' },
          topScoringDrivers: [],
          driversToFocusOn: [],
        };
        const data = res?.response ? { ...res.response } : noData;

        if (data.topScoringDrivers.length !== data.driversToFocusOn.length) {
          const minLength = Math.min(data.topScoringDrivers.length, data.driversToFocusOn.length);
          if (data.topScoringDrivers.length > minLength) {
            data.topScoringDrivers = data.topScoringDrivers.slice(0, minLength);
          } else {
            data.driversToFocusOn = data.driversToFocusOn.slice(0, minLength);
          }
        }

        setResponse(data);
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

export default useTransformationDrivers;
