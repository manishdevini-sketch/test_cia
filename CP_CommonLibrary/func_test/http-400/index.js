const { middleware, BadRequestError } = require('../../index');

const handler = async function (ctx, req) {
  throw new BadRequestError('badrequest error');
};

module.exports = middleware([], handler, []);
