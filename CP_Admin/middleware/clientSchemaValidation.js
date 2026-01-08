const { CustomError } = require('@cp/common')
const constant = require('../config/constant')

const validateCreateClientReqBody = async (context, req) => {
  if (!req.body)
    throw new CustomError('No request body passed', 400, {
      success: false,
      error: constant.INVALIDDATAPROVIDED,
    })
}

module.exports = {
  validateCreateClientReqBody,
}
