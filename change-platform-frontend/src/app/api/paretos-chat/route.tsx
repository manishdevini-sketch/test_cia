import { NextResponse } from 'next/server';
import axios from 'axios';
import {
  CHAT_ROLES,
  APIChatMessage,
  SendChatMessagePayload,
  UIChatMessage,
  UIVisualizationProps,
  AXIS_TYPES,
} from 'src/@types/paretosChat';

// config
import config from '@/config';

export async function POST(req) {
  const payload = (await req.json()) as SendChatMessagePayload;
  const defaultVisualization: UIVisualizationProps = {
    dataset: [
      {
        x: '',
        y: 0,
      },
    ],
    type: 'none',
    xAxisType: AXIS_TYPES.STRING,
    xKey: 'x',
    xLabel: 'default',
    yAxisType: AXIS_TYPES.NUMBER,
    yKey: 'y',
    yLabel: 'default',
  };

  const data = await axios
    .post(config.paretosChatUri ?? '', {
      apiToken: process.env.PARETOS_KEY ?? '',
      question: payload.question,
      sessionId: payload.sessionId,
      route: payload.route,
      clientName: payload.clientName,
    })
    // eslint-disable-next-line @typescript-eslint/no-shadow
    .then(({ data }) => {
      const rawAnswer = data.data as APIChatMessage;
      // replace empty visualization block with default values
      if (rawAnswer.visualization?.dataset === undefined) {
        rawAnswer.visualization = defaultVisualization;
      }
      const answer: APIChatMessage = rawAnswer;

      return {
        ...answer,
        content: answer.text,
        actions: (answer.actions || []).map((action) => ({
          ...action,
          recommended: action.recommended === 'true',
        })),
        role: CHAT_ROLES.ASSISTANT,
        id: `${crypto.randomUUID()}`,
      } as UIChatMessage;
    });

  return NextResponse.json(data);
}
