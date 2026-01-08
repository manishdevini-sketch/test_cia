import axios from 'src/utils/axios';

import { ZodError, ZodSchema } from 'zod';

// auth
import { getSessionAccessToken } from 'src/auth/msal';

export const postFetcher = async (
  url: string,
  requestBody: Record<string, unknown>,
  includeStatusCode: boolean = false,
  schemaToValidate: ZodSchema | undefined = undefined
) => {
  let requestBodyProcessed = { ...requestBody };
  if (schemaToValidate !== undefined) {
    try {
      requestBodyProcessed = schemaToValidate.parse(requestBody);
    } catch (error) {
      if (error instanceof ZodError) {
        // eslint-disable-next-line no-console
        console.warn(error);
      }
      throw error;
    }
  }

  const accessToken = await getSessionAccessToken();

  const headers = {
    Authorization: `Bearer ${accessToken}`,
  };

  const response = await axios.post(url, requestBodyProcessed, { headers });

  return includeStatusCode ? { ...response?.data, status: response.status } : response?.data;
};
