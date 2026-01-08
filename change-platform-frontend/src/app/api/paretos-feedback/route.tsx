import axios from 'axios';
import { NextResponse } from 'next/server';
import { SendFeedbackMessagePayload } from 'src/@types/paretosChat';

// config
import config from '@/config';

export async function POST(req) {
  const payload = (await req.json()) as SendFeedbackMessagePayload;

  const requestData = {
    apiToken: process.env.PARETOS_KEY ?? '',
    question: payload.question,
    feedback: payload.feedback,
    sessionId: payload.sessionId,
  };

  const data = await axios
    .post(config.paretosFeedbackUri ?? '', requestData)
    // eslint-disable-next-line @typescript-eslint/no-shadow
    .then(({ data }) => data)
    .catch((error) => {
      // eslint-disable-next-line no-console
      console.error(error);
    });

  return data ? NextResponse.json(data) : undefined;
}
