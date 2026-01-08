import axios from 'src/utils/axios';
// auth
import { getSessionAccessToken } from 'src/auth/msal';
import { AxiosRequestConfig, AxiosResponse } from 'axios';

const deleteRequest = async (url: string) => {
  const accessToken = await getSessionAccessToken();

  const headers = {
    Authorization: `Bearer ${accessToken}`,
  };
  const config: AxiosRequestConfig = {
    headers,
  };
  try {
    const response: AxiosResponse = await axios.delete(url, config || { headers });
    return response?.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`Failed to delete resource at ${url}:`, error);
    throw error;
  }
};

export default deleteRequest;
