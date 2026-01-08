/* eslint-disable no-console */

'use client';

// react
import { useState } from 'react';

// api
import axios from 'axios';

// analytics
import useAnalytics from 'src/hooks/backend/useAnalytics';

// path
import { PATH_API } from 'src/routes/paths';

function useParetosFeedback(sessionId: string) {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [response, setResponse] = useState();
  const { trackError } = useAnalytics();

  const sendFeedback = async (question: string, feedback: string) => {
    setIsLoading(true);
    try {
      const resp = await axios.post(PATH_API.paretosFeedback, {
        sessionId,
        question,
        feedback,
      });

      setResponse(resp.data);
      setIsLoading(false);
    } catch (error) {
      trackError(error);
      console.error(error);
    }
  };

  return {
    sendFeedback,
    response,
    isLoading,
  };
}

export default useParetosFeedback;
