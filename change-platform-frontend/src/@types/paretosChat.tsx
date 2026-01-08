import { ReactNode } from 'react';
import { Message } from 'ai';
import { VAChatRequest } from 'src/redux/slices/cid';

// constants
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

export enum CHAT_ROUTES_TYPES {
  DEFAULT = 'DEFAULT',
  DATA = 'DATA',
  RECOMMENDATION = 'RECOMMENDATION',
  INSIGHTS = 'INSIGHTS',
  EMAIL = 'EMAIL',
}

export enum CHAT_ROLES {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system',
  FUNCTION = 'function',
  TOOL = 'tool', // chats triggered and asked from metrics panel
}

export enum AXIS_TYPES {
  NUMBER = 'number',
  DATE = 'date',
  STRING = 'string',
}

export enum FEEDBACK_TYPES {
  THUMBS_UP = 'THUMBS_UP',
  THUMBS_DOWN = 'THUMBS_DOWN',
}

// the message to the API
export interface SendChatMessagePayload {
  question: string;
  sessionId?: string;
  route?: CHAT_ROUTES_TYPES;
  clientName?: string;
}

export interface SendFeedbackMessagePayload {
  question: string;
  feedback: string;
  sessionId?: string;
}

// the actions (same keyname) in the message coming from the API
export interface APIActionItemProps {
  title: string;
  text: string;
  recommended?: 'true' | 'false';
}

// the action item it will be parsed into to be handled by the FE
export interface UIActionItemProps extends Omit<APIActionItemProps, 'recommended'> {
  recommended: boolean;
}

// the Insights (same keyname) in the message coming from the API
export interface APIInsightItemProps {
  title: string;
  text: string;
}

// the Insight item. it will be parsed into to be handled by the FE
export interface UIInsightItemProps extends Omit<APIInsightItemProps, 'recommended'> {
  recommended: boolean;
}

// the visualization (same keyname) in the message coming from the API
interface APIChatVisualizationProps {
  xKey: string;
  yKey: string;
  xAxisType: AXIS_TYPES;
  yAxisType: AXIS_TYPES;
  xLabel: string;
  yLabel: string;
  type: 'bar' | 'line' | 'none';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dataset: Record<string, any>[];
}

// the visualization item it will be parsed into to be handled by the FE
export interface UIVisualizationProps extends APIChatVisualizationProps {}

// the message that is coming from the API
export interface APIChatMessage {
  text: string;
  source?: string;
  route?: CHAT_ROUTES_TYPES;
  actions?: APIActionItemProps[];
  recommendations?: APIRecommendationItemProps[];
  insights?: APIInsightItemProps[];
  strategies?: APIStrategyItemProps[];
  visualization?: APIChatVisualizationProps | null;
}

// the recommendations (same keyname) in the message coming from the API
export interface APIRecommendationItemProps {
  title: string;
  text: string;
}

// the recommendation item. it will be parsed into to be handled by the FE
export interface UIRecommendationItemProps extends APIRecommendationItemProps {}

export interface APIStrategyItemProps {
  title: string;
  text: string;
  effort: 'LOW' | 'MEDIUM' | 'HIGH';
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface UIStrategyItemProps extends APIStrategyItemProps {}

// Used for attaching the metrics widget preview in chat rows
export interface UIMetricsWidget {
  image: string;
  content: string;
}

// the action item it will be parsed into to be handled by the FE
export interface UIChatMessage
  extends Omit<
      APIChatMessage,
      'actions' | 'recommendations' | 'insights' | 'strategies' | 'visualization' | 'text'
    >,
    Message {
  id: string;
  questionUID?: string;
  sessionId?: string;
  createdAt?: Date;
  route?: CHAT_ROUTES_TYPES;
  role: CHAT_ROLES;
  content: string;
  actions?: UIActionItemProps[];
  recommendations?: UIRecommendationItemProps[];
  insights?: UIInsightItemProps[];
  strategies?: UIStrategyItemProps[];
  visualization?: UIVisualizationProps;
  titleComponent?: ReactNode;
  interactiveElement?: ReactNode;
  email?: string;
  animation?: React.JSX.Element;
  image?: string;
  metricsWidget?: UIMetricsWidget;
  vaChatRequest?: VAChatRequest;
  cardCategory?: DiscoverabilityCategory;
  missing?: boolean;
  params_fe?: any;
  projectId?: string;
  projectName?: string;
  programId?: string;
  programName?: string;
  sysId?: string;
}
