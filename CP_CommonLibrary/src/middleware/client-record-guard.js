const {
  userCanAccessAllClients,
} = require('../auth-utils/user-can-access-all-clients');
const { ForbiddenError, InternalError } = require('../errors');

/**
 * Creates a middleware to validate user's access to a client record. The parameter
 * @param {async (ctx, req) => string}
 * @return {import("@azure/functions").AzureFunction}
 */
module.exports = function clientRecordGuard(getClientUId) {
  if (typeof getClientUId !== 'function') {
    throw new InternalError(
      'Invalid argument passed to getClientUId. Argument must be a function'
    );
  }

  return async (ctx, req) => {
    const { roles, clientUId } = ctx;

    if (!roles) {
      throw new ForbiddenError('User roles are not set.');
    }

    const requestClientUId = await getClientUId(ctx, req);
    if (!requestClientUId) {
      throw new ForbiddenError(
        'Could not retrieve a valid client ID for the request.'
      );
    }
    if (!req.params.clientUId)
      // set this in the request if there is not already a parameter setting it
      req.params.clientUId = requestClientUId.toLowerCase();

    if (userCanAccessAllClients(roles)) {
      return;
    }

    // clientUId in context comes from setUserInfoInRequest middleware
    if (!clientUId) {
      throw new ForbiddenError('Client ID is not set for the user.');
    }

    if (requestClientUId.toLowerCase() !== clientUId.toLowerCase()) {
      throw new ForbiddenError(
        'User does not have access to the client record.'
      );
    }
  };
};

