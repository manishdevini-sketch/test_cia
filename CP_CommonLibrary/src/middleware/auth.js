const { decodeToken } = require('../decrypt');
const { ERROR_LABEL } = require('../enum/constant');
const { Unauthorize, InternalError } = require('../errors');
const { tokenAuthentication } = require('../tokenAuthentication');

const config = require('../../config');

module.exports = async function auth(ctx, req) {
  if (req.headers?.authorization === undefined) {
    throw new Unauthorize(ERROR_LABEL.UNAUTHORIZED);
  }

  if (
    config.TOKEN_URL === undefined ||
    config.AUDIENCE_URL === undefined ||
    config.ISSUER_URL === undefined
  ) {
    throw new InternalError(ERROR_LABEL.MISSING_VAR);
  }

  let token;

  try {
    const decodedToken = await decodeToken(req.headers.authorization);

    token = await tokenAuthentication(
      decodedToken.accessToken,
      decodedToken.decodedHeader.kid
    );
  } catch (error) {
    throw new Unauthorize(error);
  }

  if (!token) {
    throw new Unauthorize(ERROR_LABEL.UNAUTHORIZED);
  }

  if (
    token.unique_name === undefined ||
    token.exp === undefined ||
    token.oid === undefined ||
    token.roles === undefined
  ) {
    throw new Unauthorize(ERROR_LABEL.UNAUTHORIZED);
  }

  ctx.email = token.unique_name;
  ctx.roles = token.roles;
};
