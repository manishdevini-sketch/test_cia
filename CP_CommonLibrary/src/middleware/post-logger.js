const { logger, trackTrace } = require('../logger')

module.exports = function postLogger(ctx, req) {  
  trackTrace('Request Completed', logger.Contracts.SeverityLevel.Information, {
    req,
    res: ctx.res,
  })
}
