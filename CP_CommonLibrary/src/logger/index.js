const {
  APP_INSIGHT_CONNECT_STRING,
  LOG_SENSITIVE_DATA,
} = require('../../config')

if (process.env.NODE_ENV === 'test') {
  jest.mock('applicationinsights', () => ({
    setup: jest.fn().mockReturnThis(),
    setAutoDependencyCorrelation: jest.fn().mockReturnThis(),
    setAutoCollectRequests: jest.fn().mockReturnThis(),
    setAutoCollectPerformance: jest.fn().mockReturnThis(),
    setAutoCollectExceptions: jest.fn().mockReturnThis(),
    setAutoCollectDependencies: jest.fn().mockReturnThis(),
    setAutoCollectConsole: jest.fn().mockReturnThis(),
    setUseDiskRetryCaching: jest.fn().mockReturnThis(),
    setAutoCollectPreAggregatedMetrics: jest.fn().mockReturnThis(),
    setSendLiveMetrics: jest.fn().mockReturnThis(),
    setAutoCollectHeartbeat: jest.fn().mockReturnThis(),
    setAutoCollectIncomingRequestAzureFunctions: jest.fn().mockReturnThis(),
    setInternalLogging: jest.fn().mockReturnThis(),
    setDistributedTracingMode: jest.fn().mockReturnThis(),
    enableWebInstrumentation: jest.fn().mockReturnThis(),
    start: jest.fn().mockReturnThis(),
    DistributedTracingModes: { AI: 0, AI_AND_W3C: 1 },
    defaultClient: {
      addTelemetryProcessor: jest.fn(),
      trackRequest: jest.fn().mockReturnThis(),
      trackTrace: jest.fn(),
      trackDependency: jest.fn(),
    },
  }))
}

const appInsights = require('applicationinsights')

appInsights
  .setup(APP_INSIGHT_CONNECT_STRING)
  .setDistributedTracingMode(appInsights.DistributedTracingModes.AI)
  .enableWebInstrumentation(false)
  .setAutoCollectConsole(true, false)
  .setAutoCollectDependencies(true)
  .setAutoCollectExceptions(true)
  .setAutoCollectHeartbeat(true)
  .setAutoCollectIncomingRequestAzureFunctions(true)
  .setAutoCollectPerformance(true, true)
  .setAutoCollectPreAggregatedMetrics(true)
  .setAutoCollectRequests(true)
  .setAutoDependencyCorrelation(true)
  .setInternalLogging(false, false)
  .setSendLiveMetrics(true)
  .setUseDiskRetryCaching(true)
  .start()

appInsights.defaultClient.addTelemetryProcessor((envelope, _contextObjects) => {
  if (envelope.data.baseType === 'RequestData') {
    const name = envelope.data.baseData.name
    envelope.tags['ai.operation.name'] = name
  }
  return true
})

exports.trackTrace = (message, severity, properties) => {
  const insight = overwriteInsight(properties)

  const props = {
    message: `${message} - ${properties.req.url}`,
    severity,
  }

  if (LOG_SENSITIVE_DATA) {
    props.properties = {
      ...properties,
    }
  }

  insight.defaultClient.trackTrace(props)
}

exports.trackException = (error, properties) => {
  const insight = overwriteInsight(properties)
  const props = {
    exception: error,
    message: error?.body?.msg,
    severity: appInsights?.Contracts?.SeverityLevel?.Error,
  }

  if (LOG_SENSITIVE_DATA) {
    props.properties = {
      ...properties,
    }
  }

  insight.defaultClient.trackException(props)
}

exports.trackDependency = (dependency, properties) => {
  const insight = overwriteInsight(properties)

  const props = dependency

  if (LOG_SENSITIVE_DATA) {
    props.properties = {
      ...properties,
    }
  }

  insight.defaultClient.trackDependency(props)
}

exports.trackEvent = (name, properties) => {
  const insight = overwriteInsight(properties)

  const props = {
    name,
  }

  if (LOG_SENSITIVE_DATA) {
    props.properties = {
      ...properties,
    }
  }

  insight.defaultClient.trackEvent(props)
}

const overwriteInsight = (properties) => {
  appInsights.defaultClient.context.tags['ai.session.id'] =
    properties.req.headers['session-id'] || 'dev-test'

  appInsights.defaultClient.context.tags['ai.user.id'] =
    properties.req.headers['user-info-id'] || 'dev-test'

  return appInsights
}

exports.logger = appInsights
