const {
  changeImpactIntermediate2,
} = require('../controller/ChangeImpactUploadController')
const { trackEvent, trackException } = require('@cp/common/src/logger')

module.exports = async function (context, myTimer) {
  const id = 'changeimpact-api-file-scheduler'

  try {
    context.log('scheduler triggered')

    context.log(new Date().toISOString(),'CI Bulk Upload Schedular started')

    trackEvent('scheduler-changeimpact-file-trigger-started', {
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
    await changeImpactIntermediate2(context)

    trackEvent('scheduler-changeimpact-file-trigger-completed', {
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
      context.log('File processing interrupted')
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
    context.log('error', err)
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
