// axios
import { AxiosRequestConfig, AxiosRequestHeaders, AxiosResponse } from 'axios';
import axios from 'src/utils/axios';

// auth
import { getSessionAccessToken } from 'src/auth/msal';

export type ProgressCallback = (progress: number) => void;
export type DurationCallback = (progress: number) => void;

const fileUploadPostRequest = async (
  url: string,
  { arg }: { arg: Record<string, unknown> },
  argHeaders?: AxiosRequestHeaders,
  progressCallback?: ProgressCallback,
  durationCallback?: DurationCallback
) => {
  const accessToken = await getSessionAccessToken();
  // eslint-disable-next-line no-console
  console.log('argHeaders', argHeaders);

  const headers = {
    ...argHeaders,
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'text/csv', // Set Content-Type to text/csv
  };

  const config: AxiosRequestConfig = {
    headers,
  };

  if (progressCallback && durationCallback) {
    const startTime = Date.now();
    let expectedTotalTime = 0;

    config.onUploadProgress = (progressEvent) => {
      if (progressEvent.event.lengthComputable) {
        const percentCompleted = Math.round(
          (progressEvent.loaded / progressEvent.event.total) * 100
        );

        if (progressEvent.event.total > 0) {
          const timeElapsed = Date.now() - startTime;
          const remainingBytes = progressEvent.event.total - progressEvent.loaded;
          expectedTotalTime = (remainingBytes / progressEvent.loaded) * timeElapsed;
          const durationLeft = parseFloat((Math.round(expectedTotalTime) / 1000).toFixed(2));

          progressCallback(percentCompleted);
          durationCallback(durationLeft);
        }
      }
    };
  }

  const response: AxiosResponse = await axios.post(url, arg, config || { headers });
  return response?.data;
};

export default fileUploadPostRequest;
