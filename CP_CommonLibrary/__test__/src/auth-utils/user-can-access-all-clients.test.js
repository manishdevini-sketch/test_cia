const { userCanAccessAllClients } = require('../../../src/auth-utils');
const { API_ROLES } = require('../../../src/enum');
const sequelize = require('sequelize');

const appInsights = require('applicationinsights');

jest.mock('applicationinsights', () => {
  return {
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
    DistributedTracingModes: {
      AI: jest.fn(),
    },
    start: jest.fn(),
    defaultClient: jest.fn().mockReturnThis(),
    trackRequest: jest.fn(),
  };
});

jest.mock('sequelize', () => {
  return {
    Sequelize: jest.fn(),
    QueryTypes: jest.fn(),
  };
});

describe('userCanAccessAllClients', () => {
  it('confirms if user contains super admin role', () => {
    const roles = [API_ROLES.SuperAdmin];

    expect(userCanAccessAllClients(roles)).toEqual(true);
  });

  it('denies if user has org view', () => {
    const roles = [API_ROLES.OrganizationViewer];

    expect(userCanAccessAllClients(roles)).toEqual(false);
  });
});
