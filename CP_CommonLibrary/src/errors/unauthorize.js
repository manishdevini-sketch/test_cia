const CommonError = require('./common');
const { ERROR_LABEL } = require('../enum/constant');

module.exports = class UnauthorizeError extends CommonError {
  constructor(message, errorCode) {
    super(message);
    this.status = 401;
    this.body = {
      success: false,
      error: ERROR_LABEL.UNAUTHORIZED,
      errorCode,
      status: this.status,
      msg: message?.toString(),
    };
  }
};

