const { middleware, CustomError } = require('../../index');

const handler = async function (ctx, req) {
  throw new CustomError('test', 400, {
    success: false,
    error: 'error message',
  });
};

module.exports = middleware([], handler, []);
