const { logger, trackTrace } = require('../logger')

module.exports = async function preLogger(ctx, req) {
  trackTrace('Request Started', logger.Contracts.SeverityLevel.Information, {
    req,
  })
}
