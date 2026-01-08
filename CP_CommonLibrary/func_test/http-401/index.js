const { middleware, Unauthorize } = require('../../index');

const handler = async function (ctx, req) {
  throw new Unauthorize('invalid param error');
};

module.exports = middleware([], handler, []);
