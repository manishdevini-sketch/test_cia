const { getRestrictedUserId } = require('../../utils/get-restricted-user-id');

const { API_ROLES } = require('@cp/common');

describe('getRestrictedUserId', () => {


  it('should return undefined if the user roles is not restricted', () => {
    const context = {
      roles: [API_ROLES.OrganizationEditor],
      userInfoUId: '12345'
    };
    const result = getRestrictedUserId(context);
    expect(result).toBeUndefined();
  });

  it('should return user info id if the user roles is restricted', () => {
    const context = {
      roles: [API_ROLES.ProgramEditor],
      userInfoUId: '12345',
    };
    const result = getRestrictedUserId(context);
    expect(result).toBe('12345');
  });

  it('should return undefined if the user roles is not in context', () => {
    const context = {
      roles: undefined,
      userInfoUId: '12345'
    };
    const result = getRestrictedUserId(context);
    expect(result).toBeUndefined();
  });
});