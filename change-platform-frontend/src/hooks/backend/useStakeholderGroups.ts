'use client';

// react
import { useState } from 'react';

// packages
import useSWR from 'swr';

// utils
import fetcher from 'src/utils/fetcher';
import { IStakeholderGroup } from 'src/@types/metricsPanel/stakeholderGroups';
import { MetricsPriorityLevel } from 'src/@types/metricsPanel/metricsPriorityLevels';

// hooks
import useAuth from 'src/hooks/useAuth';

const useStakeholderGroups = () => {
  const { clientInfo } = useAuth();
  const clientId = clientInfo?.clientId;
  const [response, setResponse] = useState<IStakeholderGroup[]>();
  const MAX_GROUPS = 10;

  // we want to sort by priority level
  // this controls the order of how we want it sorted
  const SORT_ORDER = [
    MetricsPriorityLevel.HIGH,
    MetricsPriorityLevel.MEDIUM,
    MetricsPriorityLevel.LOW,
  ];

  const { isLoading, isValidating, error } = useSWR(
    clientId ? `/cid/v1/focus-on-stakeholders?enterpriseUId=${clientId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res) => {
        const stakeholderGroups = res?.data?.map((stakeholderGroup) => stakeholderGroup) || [];
        setResponse(stakeholderGroups.slice(0, MAX_GROUPS));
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

export default useStakeholderGroups;
