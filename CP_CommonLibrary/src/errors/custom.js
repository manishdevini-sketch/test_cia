const CommonError = require('./common');

module.exports = class CustomError extends CommonError {
  constructor(message, status, body, errorCode) {
    super(message);
    this.status = status;
    this.body = body;

    if (typeof body === 'object') {
      this.body.status = this.status;
      this.body.errorCode = errorCode;

      if (message && typeof message == 'object') {
        this.body.msg = JSON.stringify(message);
      } else if (message && typeof message == 'string') {
        this.body.msg = message.toString();
      } else {
        this.body.msg = '';
      }
    }
  }
};

