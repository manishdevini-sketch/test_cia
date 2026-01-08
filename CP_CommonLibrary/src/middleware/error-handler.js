const { logger, trackTrace, trackException } = require('../logger')
const configuration = require('../../config')

module.exports = {
  errorResponseHandler: (err, ctx) => {
    if (err) {
      const status = err.body.status || 0
      const errorSuccess = err.body.success || false
      const errorBody = err.body.error || ''

      if (status >= 400 && status < 499) {
        trackTrace('Warning Occured', logger.Contracts.SeverityLevel.Warning, {
          req: ctx.req,
          res: ctx.res,
          error: err,
        })
      }

      if (status >= 500 && status < 599) {
        trackException(err, {
          req: ctx.req,
          res: ctx.res,
        })
      }

      return {
        status,
        body: {
          success: errorSuccess,
          error: errorBody,
          errorCode: err.body.errorCode,
          __errorDetails__:
            !configuration.DISABLE_ERROR_DETAILS_IN_RESPONSE &&
            err.body.errorDetails
              ? err.body.errorDetails
              : undefined,
        },
        headers: { 'Content-Type': 'application/json' },
      }
    }
  },
  disableErrorHandling: false,
}
