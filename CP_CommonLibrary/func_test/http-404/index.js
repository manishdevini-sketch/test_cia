const { middleware, DataNotFound } = require('../../index');

const handler = async function (ctx, req) {
  throw new DataNotFound('not found error');
};

module.exports = middleware([], handler, []);
