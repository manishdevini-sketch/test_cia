'use client';

// config
import config from '@/config';

// utils
import { postFetcher } from 'src/utils/postFetcher';
import useAuth from 'src/hooks/useAuth';

const useFeedback = () => {
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;

  const sendFeedback = async ({ questionUId, feedbackCategories }) => {
    const response = await postFetcher(`${config.apiBaseUrl}/virtualagent/v1/api/feedback`, {
      questionUId,
      feedbackCategories,
      clientUId,
    });
  };
  return { sendFeedback };
};

export default useFeedback;
