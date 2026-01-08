const { ERROR_MESSAGE, errorMsg } = require('../config/constant')
const { getClientLevels } = require('../controller/GetClientsDetailController')
const process = require('process')

const {
  InternalError,
  tokenAuthentication,
  decodeToken,
  Unauthorize,
} = require('@cp/common')

module.exports = async function (context, req) {
  try {
    if (req.headers?.authorization === undefined) {
      throw new Unauthorize(errorMsg.UNAUTHORIZED)
    }

    if (
      process.env.AUTHENTICATION_TOKEN_URL === undefined ||
      process.env.AUTHENTICATION_AUDIENCE_URL === undefined ||
      process.env.AUTHENTICATION_ISSUER_URL === undefined
    ) {
      throw new InternalError(ERROR_MESSAGE.MISSING_VAR)
    }
    let token
    try {
      const decodedToken = await decodeToken(req.headers.authorization)

      token = await tokenAuthentication(
        decodedToken.accessToken,
        decodedToken.decodedHeader.kid
      )
    } catch (error) {
      throw new Unauthorize(errorMsg.UNAUTHORIZED)
    }

    if (token.exp === undefined) {
      throw new Unauthorize(errorMsg.UNAUTHORIZED)
    }

    const response = await getClientLevels()

    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: { success: true, data: response },
    }
  } catch (error) {
    if (error.status == 401) {
      context.res = {
        headers: {
          ...context.res.headers,
          'Content-Type': 'application/json',
        },
        status: 401,
        body: { success: false, message: errorMsg.UNAUTHORIZED },
      }
      return
    }
    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      status: 500,
      body: { success: false, error: errorMsg.MSG500 },
    }
  }
}
