const CommonError = require('./common');
const { ERROR_LABEL } = require('../enum/constant');

module.exports = class InvalidParamsError extends CommonError {
  constructor(message, errorCode) {
    super(message);
    this.status = 422;
    this.body = {
      success: false,
      error: ERROR_LABEL.INVALID_PARAMS,
      errorCode,
      status: this.status,
      msg: message?.toString(),
      errorDetails: message?.toString(),
    };
  }
};

