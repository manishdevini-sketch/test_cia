'use client';

// react
import { useState } from 'react';

// packages
import useSWR from 'swr';

// utils
import fetcher from 'src/utils/fetcher';
import { ILeadershipAlignmentData } from 'src/@types/metricsPanel/leadershipAlignment';

// hooks
import useAuth from 'src/hooks/useAuth';

const useLeadershipAlignment = () => {
  const { clientInfo } = useAuth();

  const clientId = clientInfo?.clientId;

  const [response, setResponse] = useState<ILeadershipAlignmentData>();

  const { isLoading, isValidating, error } = useSWR(
    clientId ? `/cid/v1/leadership-alignment?clientId=${clientId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res) => {
        const leadershipAlignmentData: ILeadershipAlignmentData = {};
        leadershipAlignmentData.insightScanZone = res?.data.insightScanZone;
        leadershipAlignmentData.motivationalDriversScore = res?.data.motivationalDriversScore;
        leadershipAlignmentData.psychologicalSafetyScore = res?.data.psychologicalSafetyScore;
        leadershipAlignmentData.responseRate = res?.data.responseRate;
        leadershipAlignmentData.teamsNeedAttention =
          res?.data?.teamsNeedAttention?.map((team) => team) || [];
        const teams = res?.data?.teamsNeedAttention?.map((team) => team) || [];
        if (res?.data?.teamsNeedAttention && res?.data?.teamsNeedAttention.length > 3) {
          teams.sort((a, b) => b.prioritizationScore - a.prioritizationScore);
          leadershipAlignmentData.teamsNeedAttention = teams;
          leadershipAlignmentData?.teamsNeedAttention?.splice(3);
        }
        setResponse(leadershipAlignmentData);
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

export default useLeadershipAlignment;
