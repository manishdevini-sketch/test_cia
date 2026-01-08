const {
  bulkUploadSchedular,
} = require('../controller/ChangeImpactUploadController')
const { trackEvent, trackException } = require('@cp/common/src/logger')

module.exports = async function (context, myTimer) {
  const id = 'changeimpact-api-bulkupload-scheduler'

  try {
    context.log('scheduler triggered')

    trackEvent('scheduler-changeimpact-bulkupload-trigger-started', {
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

    await bulkUploadSchedular(context)

    trackEvent('scheduler-changeimpact-bulkupload-trigger-completed', {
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
      context.log('CI Bulk Upload Interrupted!')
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
