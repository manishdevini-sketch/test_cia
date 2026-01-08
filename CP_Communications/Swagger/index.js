/* istanbul ignore file */
const specs = require('../swagger-spec.json');

module.exports = async function (context, req) {
  context.res = {
    context: 'application/json',
    body: specs,
  };
};
