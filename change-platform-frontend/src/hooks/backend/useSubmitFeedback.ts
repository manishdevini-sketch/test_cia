'use client';

// config
import config from '@/config';

// utils
import { postFetcher } from 'src/utils/postFetcher';

// hooks
import useAuth from 'src/hooks/useAuth';

const useSubmitFeedback = () => {
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;
  const submitFeedback = async (selectedStar, feedback) => {
    const response = await postFetcher(`${config.apiBaseUrl}/admin/v1/user-feedback`, {
      clientId: clientUId,
      review: selectedStar,
      feedback,
    });
  };
  return { submitFeedback };
};

export default useSubmitFeedback;
