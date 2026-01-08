import axios from 'axios';

// config
import config from '@/config';
import useAnalytics from 'src/hooks/backend/useAnalytics';
import { MessageType, SeverityLevel } from 'src/@types/global';
import { appInsights } from 'src/services/AppInsightsServices';

// utils
import { isTrueSet } from 'src/utils/utils';
// ----------------------------------------------------------------------
const { trackException, trackTrace, trackEvent } = useAnalytics();

const axiosInstance = axios.create({ baseURL: config.apiBaseUrl || '' });

axiosInstance.interceptors.request.use(
  (request) => {
    const randomUUID = crypto.randomUUID();
    const appInsightLocalStorage = localStorage.getItem('redux-appInsightSession');
    const { appInsightSession } = appInsightLocalStorage ? JSON.parse(appInsightLocalStorage) : '';
    const appInsightSessionData = appInsightSession ? JSON.parse(appInsightSession) : {};
    request.headers['session-id'] = randomUUID;
    request.headers['user-info-id'] = appInsightSessionData.userInfoId;
    appInsights.context.session.id = randomUUID;
    trackEvent(
      { name: request.url ? request.url : MessageType.STARTED },
      {
        eventType: MessageType.STARTED,
        source: 'FE',
        method: request.method,
        time: new Date(),
        properties: isTrueSet(config.isTrackAPIAppInsightEnabled)
          ? {
              url: request.url,
              headers: request.headers,
              data: request.data,
            }
          : {},
      }
    );
    return request;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => {
    appInsights.context.session.id = response.headers?.['session-id'];
    trackEvent(
      { name: response.config.url ? response.config.url : MessageType.COMPLETED },
      {
        eventType: MessageType.COMPLETED,
        source: 'FE',
        success: true,
        time: new Date(),
        statusCode: response.status,
        method: response.config.method,
        properties: isTrueSet(config.isTrackAPIAppInsightEnabled)
          ? {
              url: response.config.url,
              headers: response.headers,
              data: response.data,
            }
          : {},
      }
    );
    return response;
  },
  (error) => {
    const hasWarning = error?.response?.status >= 400 && error?.response?.status <= 499;
    if (hasWarning) {
      appInsights.context.session.id = error?.response?.headers?.['session-id'];
      trackTrace(
        {
          message: error.response.config.url ? error.response.config.url : '',
          severityLevel: SeverityLevel.WARNING,
        },
        {
          message: MessageType.WARNING,
          source: 'FE',
          error: error.message,
          success: false,
          time: new Date(),
          statusCode: error.response.status,
          method: error.response.config.method,
          properties: isTrueSet(config.isTrackAPIAppInsightEnabled)
            ? {
                url: error.response.config.url,
                apiResponse: error.response.data,
              }
            : {},
        }
      );
    }
    const hasError = error?.response?.status >= 500 && error?.response?.status <= 599;
    if (hasError) {
      appInsights.context.session.id = error?.response?.headers?.['session-id'];
      trackException({
        exception: new Error(error.response.config.url),
        severity: SeverityLevel.ERROR,
        properties: isTrueSet(config.isTrackAPIAppInsightEnabled)
          ? {
              url: error.response.config.url,
              apiResponse: error.response.data,
              message: MessageType.ERROR,
              source: 'FE',
              error: error.message,
              success: false,
              time: new Date(),
              statusCode: error.response.status,
              method: error.response.config.method,
            }
          : {},
      });
    }
    return Promise.reject((error.response && error.response.data) || 'Something went wrong');
  }
);

export default axiosInstance;
