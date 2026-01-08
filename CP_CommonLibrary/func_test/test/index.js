const { middleware } = require('../../index');

module.exports = middleware(
  [],
  (ctx, req) => {
    // hello();
    ctx.res = {
      status: 200,
      body: 'hello 6',
    };
  },
  []
);
