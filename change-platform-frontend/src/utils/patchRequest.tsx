import axios from 'src/utils/axios';
// auth
import { getSessionAccessToken } from 'src/auth/msal';

const patchRequest = async (url: string, { arg }: { arg: Record<string, unknown> }) => {
  const accessToken = await getSessionAccessToken();

  const headers = {
    Authorization: `Bearer ${accessToken}`,
  };

  const response = await axios.patch(url, arg, { headers });

  return response?.data;
};

export default patchRequest;
