/* eslint-disable no-console */
import { appInsights } from 'src/services/AppInsightsServices';

export interface CustomTelemtry {
  message: string;
  success: boolean;
  time: Date;
  error: string;
  statusCode?: string;
  method?: string;
  properties?: { [key: string]: string };
}

export interface IEventTelemetry {
  /**
   * @description An event name string
   * @type {string}
   * @memberof IEventTelemetry
   */
  name: string;
  /**
   * @description custom defined iKey
   * @type {string}
   * @memberof IEventTelemetry
   */
  iKey?: string;
}

export interface ICustomProperties {
  [key: string]: any;
}

export interface IExceptionTelemetry {
  /**
   * Unique guid identifying this error
   */
  id?: string;
  severityLevel?: number;
  error?: Error;
  exception?: Error;
}

export interface ITraceTelemetry {
  /**
   * @description A message string
   * @type {string}
   * @memberof ITraceTelemetry
   */
  message: string;
  severityLevel: number;
}

export default function useAnalytics() {
  const trackPageName = (pageName) => {
    try {
      appInsights.trackPageView({ name: pageName });
    } catch (error) {
      console.log(error);
    }
  };

  const trackCustomEvent = (eventName) => {
    try {
      appInsights.trackEvent({ name: eventName });
    } catch (error) {
      console.log(error);
    }
  };

  const trackError = (error) => {
    try {
      appInsights.trackException(error);
    } catch (e) {
      console.log(e);
    }
  };

  const trackTrace = (ITraceTelemetry: ITraceTelemetry, ICustomProperties: ICustomProperties) => {
    try {
      appInsights.trackTrace(ITraceTelemetry, ICustomProperties);
    } catch (e) {
      console.log(e);
    }
  };

  const trackEvent = (IEventTelemetry: IEventTelemetry, ICustomProperties: ICustomProperties) => {
    try {
      appInsights.trackEvent(IEventTelemetry, ICustomProperties);
    } catch (error) {
      console.log(error);
    }
  };

  const trackException = (ICustomProperties) => {
    try {
      appInsights.trackException(ICustomProperties);
    } catch (e) {
      console.log(e);
    }
  };

  return {
    trackPageName,
    trackCustomEvent,
    trackError,
    trackTrace,
    trackEvent,
    trackException,
  };
}
