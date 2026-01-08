const { middleware } = require('@senacor/azure-function-middleware');

module.exports.middleware = (
  preHandler,
  handler,
  postHandler,
  sequelize,
  redis
) => {
  return middleware(
    [
      require('./pre-logger'),
      require('./auth'),
      require('./set-user-info-in-request')({ sequelize, redis }),
      ...preHandler,
    ],
    handler,
    [require('./content-type-json'), ...postHandler, require('./post-logger')],
    require('./error-handler')
  );
};

module.exports.guidValidation = require('./guid-validation');
module.exports.customJoi = require('./input-validator');

module.exports.routeGuard = require('./route-guard');
module.exports.readGuard = require('./read-guard');
module.exports.writeGuard = require('./write-guard');
module.exports.clientRecordGuard = require('./client-record-guard');

