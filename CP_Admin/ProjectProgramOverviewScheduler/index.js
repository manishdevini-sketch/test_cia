const { projProgCompletionRiskCalculations } = require('@cp/common')
const { trackEvent, trackException } = require('@cp/common/src/logger')
const sequelize = require('../config/database')

module.exports = async function (context, myTimer) {
  const id = 'admin-api-scheduler'

  try {
    context.log('scheduler triggered')

    trackEvent('scheduler-admin-trigger-started', {
      req: {
        headers: {
          'session-id': id,
          'user-id': id,
        },
      },
      executionContext: context.executionContext,
      bindingDefinitions: context.bindingDefinitions,
      bindings: context.bindings,
    })

    await projProgCompletionRiskCalculations(sequelize)

    trackEvent('scheduler-admin-trigger-completed', {
      req: {
        headers: {
          'session-id': id,
          'user-id': id,
        },
      },
      executionContext: context.executionContext,
      bindingDefinitions: context.bindingDefinitions,
      bindings: context.bindings,
    })

    if (myTimer.isPastDue) {
      context.log('Data Updation Interrupted!')
    }
  } catch (err) {
    trackException(err, {
      req: {
        headers: {},
      },
      executionContext: context.executionContext,
      bindingDefinitions: context.bindingDefinitions,
      bindings: context.bindings,
    })

    context.res = {
      headers: {
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json',
      },
      body: {
        success: false,
        error: err,
      },
    }
  }
}
