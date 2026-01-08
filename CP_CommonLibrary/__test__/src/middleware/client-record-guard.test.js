const { API_ROLES } = require('../../../src/enum');
const { ForbiddenError } = require('../../../src/errors');
const { clientRecordGuard } = require('../../../src/middleware');

describe('clientRecordGuard', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should return a function', () => {
    const getClientUId = jest.fn();
    const result = clientRecordGuard(getClientUId);
    expect(typeof result).toBe('function');
  });

  test('should pass client ID validation for user that has access to the client', async () => {
    const clientId = 'clientLinkedToUser';
    const getClientUId = jest.fn().mockResolvedValue(clientId);
    const ctx = {
      clientUId: clientId,
      roles: [API_ROLES.OrganizationViewer],
    };
    const req = { params: {} };
    const guard = clientRecordGuard(getClientUId);
    expect(await guard(ctx, req)).resolves;
    expect(getClientUId).toHaveBeenCalled();
    expect(req.params.clientUId).toEqual('clientlinkedtouser');
  });

  test('should fail client ID validation for user that does not have access to the client id', async () => {
    const userClient = 'clientLinkedToUser';
    const reqClient = 'clientNotLinkedToUser';
    const getClientUId = jest.fn().mockResolvedValue(reqClient);
    const ctx = {
      clientUId: userClient,
      roles: [API_ROLES.OrganizationViewer],
    };
    const req = { params: {} };
    const guard = clientRecordGuard(getClientUId);
    await expect(guard(ctx, req)).rejects.toThrow(ForbiddenError);
    expect(getClientUId).toHaveBeenCalled();
  });

  test('should pass client ID validation for user that has access to all client IDs', async () => {
    const userClient = 'clientLinkedToUser';
    const reqClient = 'clientNotLinkedToUser';
    const getClientUId = jest.fn().mockResolvedValue(reqClient);
    const ctx = {
      clientUId: userClient,
      roles: [API_ROLES.SuperAdmin],
    };
    const req = { params: {} };
    const guard = clientRecordGuard(getClientUId);
    expect(await guard(ctx, req)).resolves;
    expect(getClientUId).toHaveBeenCalled();
  });

  test('should fail if user client id is not in context', async () => {
    const clientId = 'clientLinkedToUser';

    const getClientUId = jest.fn().mockResolvedValue(clientId);
    const ctx = {
      roles: [API_ROLES.OrganizationViewer],
    };
    const req = { params: {} };
    const guard = clientRecordGuard(getClientUId);

    await expect(guard(ctx, req)).rejects.toThrow(ForbiddenError);
  });

  test('should pass client ID validation for IDs with the same value but different cases', async () => {
    const clientId = 'clientLinkedToUser';
    const getClientUId = jest.fn().mockResolvedValue(clientId.toUpperCase());
    const ctx = {
      clientUId: clientId,
      roles: [API_ROLES.OrganizationViewer],
    };
    const req = { params: {} };
    const guard = clientRecordGuard(getClientUId);
    expect(await guard(ctx, req)).resolves;
    expect(getClientUId).toHaveBeenCalled();
    expect(req.params.clientUId).toEqual('clientlinkedtouser');
  });
});

