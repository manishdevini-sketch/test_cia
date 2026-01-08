const { middleware, InternalError } = require('../../index');

const handler = async function (ctx, req) {
  throw new InternalError('internal error');
};

module.exports = middleware([], handler, []);
