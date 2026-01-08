import axios from 'src/utils/axios';
import { AxiosRequestConfig } from 'axios';
import { getSessionAccessToken } from 'src/auth/msal';

const fetcher = async (url: string, config?: AxiosRequestConfig) => {
  try {
    // this access token will only work against protected RN backends
    const accessToken = await getSessionAccessToken();
    const headers = {
      ...config?.headers,
      Authorization: `Bearer ${accessToken}`,
    };

    const response = await axios.get(url, { ...config, headers });
    return response?.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error fetching data:', error);
    throw error;
  }
};

export default fetcher;
