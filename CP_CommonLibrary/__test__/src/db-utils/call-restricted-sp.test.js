const Sequelize = require('sequelize-mock');
const { callStoredProcedure } = require('../../../src/db-utils');
const {
  STORED_PROCEDURES_WITH_RESTRICTED_UID,
} = require('../../../src/db-utils/constants');
const { API_ROLES } = require('../../../src/enum/constant');

const sequelizeMock = new Sequelize();

const queryType = Sequelize.QueryTypes.RAW;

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

describe('db-utils', () => {
  describe('callStoredProcedure', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('calls a stored procedure without restricted user uid if sp is not part of restricted list', async () => {
      const spy = jest.spyOn(sequelizeMock, 'query').mockResolvedValue(true);
      const roles = ['Program_Viewer_Access'];
      const userInfoUId = 'test';
      const ctx = {
        userInfoUId,
        roles,
      };
      const sp = 'my_test_usp';
      const bindings = {
        foo: 'bar',
        baz: 'biz',
      };
      const expectedQueryString = `EXEC [dbo].[my_test_usp] @foo=:foo, @baz=:baz`;
      const expectedReplacements = {
        foo: 'bar',
        baz: 'biz',
      };
      const expectedOptions = {
        replacements: expectedReplacements,
        type: queryType,
      };

      await callStoredProcedure(ctx, sequelizeMock, sp, bindings);
      expect(spy).toHaveBeenCalledWith(expectedQueryString, expectedOptions);
    });

    it('calls a stored procedure with restricted user uid if sp is restricted', async () => {
      const spy = jest.spyOn(sequelizeMock, 'query').mockResolvedValue(true);
      const roles = [API_ROLES.ProgramViewer];
      const userInfoUId = 'test';
      const ctx = {
        userInfoUId,
        roles,
      };
      const sp = STORED_PROCEDURES_WITH_RESTRICTED_UID[0];
      const bindings = {
        foo: 'bar',
        baz: 'biz',
      };
      const expectedQueryString = `EXEC [dbo].[${sp}] @foo=:foo, @baz=:baz, @restrictedUserUid=:restrictedUserUid`;
      const expectedReplacements = {
        foo: 'bar',
        baz: 'biz',
        restrictedUserUid: 'test',
      };
      const expectedOptions = {
        replacements: expectedReplacements,
        type: queryType,
      };

      await callStoredProcedure(ctx, sequelizeMock, sp, bindings);
      expect(spy).toHaveBeenCalledWith(expectedQueryString, expectedOptions);
    });

    it('calls a stored procedure without restricted user uid if user is not restricted', async () => {
      const spy = jest.spyOn(sequelizeMock, 'query').mockResolvedValue(true);
      const roles = [API_ROLES.EnterpriseAdmin];
      const userInfoUId = 'test';
      const ctx = {
        userInfoUId,
        roles,
      };
      const sp = STORED_PROCEDURES_WITH_RESTRICTED_UID[0];
      const bindings = {
        foo: 'bar',
        baz: 'biz',
      };
      const expectedQueryString = `EXEC [dbo].[${sp}] @foo=:foo, @baz=:baz`;
      const expectedReplacements = {
        foo: 'bar',
        baz: 'biz',
      };
      const expectedOptions = {
        replacements: expectedReplacements,
        type: queryType,
      };

      await callStoredProcedure(ctx, sequelizeMock, sp, bindings);
      expect(spy).toHaveBeenCalledWith(expectedQueryString, expectedOptions);
    });

    it('calls a stored procedure with restricted user uid if sp is restricted and user has restricted role in addition to unrestricted roles', async () => {
      const spy = jest.spyOn(sequelizeMock, 'query').mockResolvedValue(true);
      const roles = [
        API_ROLES.ProgramViewer,
        API_ROLES.EnterpriseAdmin,
        API_ROLES.SuperAdmin,
      ];
      const userInfoUId = 'test';
      const ctx = {
        userInfoUId,
        roles,
      };
      const sp = STORED_PROCEDURES_WITH_RESTRICTED_UID[0];
      const bindings = {
        foo: 'bar',
        baz: 'biz',
      };
      const expectedQueryString = `EXEC [dbo].[${sp}] @foo=:foo, @baz=:baz, @restrictedUserUid=:restrictedUserUid`;
      const expectedReplacements = {
        foo: 'bar',
        baz: 'biz',
        restrictedUserUid: 'test',
      };
      const expectedOptions = {
        replacements: expectedReplacements,
        type: queryType,
      };

      await callStoredProcedure(ctx, sequelizeMock, sp, bindings);
      expect(spy).toHaveBeenCalledWith(expectedQueryString, expectedOptions);
    });

    it('calls a stored procedure without restricted user uid if user is not restricted for all roles', async () => {
      const spy = jest.spyOn(sequelizeMock, 'query').mockResolvedValue(true);
      const roles = [
        API_ROLES.EnterpriseAdmin,
        API_ROLES.OrganizationEditor,
        API_ROLES.OrganizationMultiOrgEditor,
        API_ROLES.OrganizationViewer,
        API_ROLES.SuperAdmin,
      ];
      const userInfoUId = 'test';
      const ctx = {
        userInfoUId,
        roles,
      };
      const sp = STORED_PROCEDURES_WITH_RESTRICTED_UID[0];
      const bindings = {
        foo: 'bar',
        baz: 'biz',
      };
      const expectedQueryString = `EXEC [dbo].[${sp}] @foo=:foo, @baz=:baz`;
      const expectedReplacements = {
        foo: 'bar',
        baz: 'biz',
      };
      const expectedOptions = {
        replacements: expectedReplacements,
        type: queryType,
      };

      await callStoredProcedure(ctx, sequelizeMock, sp, bindings);
      expect(spy).toHaveBeenCalledWith(expectedQueryString, expectedOptions);
    });
  });
});
