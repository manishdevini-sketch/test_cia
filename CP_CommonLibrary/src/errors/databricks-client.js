const CommonError = require('./common')
const { ERROR_LABEL } = require('../enum/constant')

module.exports = class DatabricksClientError extends CommonError {
  constructor(message) {
    super(message)
    this.status = 500
    this.body = {
      success: false,
      error: ERROR_LABEL.INTERNAL,
      status: this.status,
      msg: message?.toString(),
    }
  }
}

