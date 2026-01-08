import { useState } from 'react';
// packages
import useSWR from 'swr';
// utils
import { postFetcher } from 'src/utils/postFetcher';

// hooks
import useAuth from 'src/hooks/useAuth';

// config
import config from '@/config';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

const useRecommendationData = (payload) => {
  const ciSummaryPayload = useSelector(
    (state: TRootState) => state.changeImpact?.overAllCISummary?.category
  );
  const { people, process, technology } = ciSummaryPayload || {};

  const [trigger, setTrigger] = useState(true);
  const [response, setResponse] = useState([]);
  const { id, level } = payload;
  const { clientInfo } = useAuth();
  const clientId = clientInfo?.clientId;

  const getRibbonData = {
    people: {
      cultureBehaviorChange: {
        scale: people?.cultureBehaviorChange?.scale,
      },
      employeeExperience: {
        scale: people?.employeeExperience?.scale,
      },
      ide: {
        scale: people?.ide?.scale,
      },
      leadership: {
        scale: people?.leadership?.scale,
      },
      learningSkilling: {
        scale: people?.learningSkilling?.scale,
      },
      scale: people?.scale,
    },
    process: {
      governance: {
        scale: process?.governance?.scale,
      },
      opModel: {
        scale: process?.opModel?.scale,
      },
      orgDesign: {
        scale: process?.orgDesign?.scale,
      },
      processProcedure: {
        scale: process?.processProcedure?.scale,
      },
      rolesResponsibilities: {
        scale: process?.rolesResponsibilities?.scale,
      },
      sustainability: {
        scale: process?.sustainability?.scale,
      },
      workingWays: {
        scale: process?.workingWays?.scale,
      },
      scale: process?.scale,
    },
    technology: {
      dataAnalytics: {
        scale: technology?.dataAnalytics?.scale,
      },
      insightsReporting: {
        scale: technology?.insightsReporting?.scale,
      },
      security: {
        scale: technology?.security?.scale,
      },
      systemPlatform: {
        scale: technology?.systemPlatform?.scale,
      },
      toolsTemplate: {
        scale: technology?.toolsTemplate?.scale,
      },

      scale: technology?.scale,
    },
  };
  const { data, error, isLoading } = useSWR(
    !response.length &&
      people?.scale !== null &&
      !!people?.cultureBehaviorChange?.scale &&
      !!process?.governance?.scale &&
      !!technology?.dataAnalytics?.scale &&
      `${config.apiBaseUrl}/changeimpact/v2/recommendation-ribbon?level=${level}&id=${id}`,
    (url) => postFetcher(url, getRibbonData),
    {
      revalidateOnFocus: false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onSuccess: (res: any) => {
        setResponse(res?.data);
        setTrigger(false);
      },
      onError: (res: { success: boolean; error: string }) => {
        // eslint-disable-next-line no-console
        console.log(res, 'error');
        setTrigger(false);
      },
    }
  );

  return {
    data,
    error,
    isLoading,
    response,
  };
};

export default useRecommendationData;
