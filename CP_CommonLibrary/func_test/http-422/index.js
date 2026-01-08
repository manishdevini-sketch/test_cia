const { middleware, InvalidParamError } = require('../../index');

const handler = async function (ctx, req) {
  throw new InvalidParamError('invalid param error');
};

module.exports = middleware([], handler, []);
