const {
  callStoredProcedure,
  webjobAppInsightLogger,
  fatigueCommLogic,
  stringify,
  mostDelayedCommLogic,
  priorityEngagementLogic,
  fatigueCommLogicV2,
  completedCommunicationLogic,
} = require('@cp/common')

const { isEmpty } = require('lodash')

module.exports.getFatigueCommunicationV2 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getFatigueCommunicationV2',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getfaitguecommunications',
      {
        ID: id,
        Level: level,
      }
    )

    if (!result.length) {
      return null
    }

    const fatigueCountMap = new Map()
    const response = {
      highestFatigue: {},
      top5FatigueShg: [],
    }

    const fatigueRes = await fatigueCommLogic(
      id,
      level,
      result,
      fatigueCountMap,
      response,
      sequelize
    )
    webjobAppInsightLogger.trackTrace({
      message: 'Completed getFatigueCommunicationV2',
      id,
      level,
    })

    return fatigueRes == null ||
      fatigueRes.highestFatigue.stakeholderGroupName == undefined
      ? null
      : {
          id: fatigueRes.highestFatigue.stakeholderGroupId,
          name: fatigueRes.highestFatigue.stakeholderGroupName,
        }
  } catch (error) {
    error.message =
      '{funcname:getFatigueCommunicationV2,message:' + stringify(error) + '}'
    throw error
  }
}

module.exports.getMostDelayedCommunicationV2 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getMostDelayedCommunicationV2',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getoverduecommunications',
      {
        ID: id,
        Level: level,
      }
    )
    if (isEmpty(result)) {
      return null
    }

    const response = await mostDelayedCommLogic(id, level, result, sequelize)

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getMostDelayedCommunicationV2 with tie breaker',
      id,
      level,
    })

    let delayedRes = null;
    if (response != null && response.length > 0) {
     delayedRes = response.map((item) => ({
      id: item.CommunicationID,
      name: item.Title,
      daysOverDue: item.DaysOverDue,
    }))

    if (delayedRes.length > 0) {
      delayedRes[0].projectId = [...new Set(result.filter(item => delayedRes[0].id === item.CommunicationID).map(item => item.projectId))].join(', ')
    }
  }
    return response ? delayedRes : null 
  } catch (error) {
    error.message =
      '{funcname:getMostDelayedCommunicationV2,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

module.exports.getpriorityEngagementCommunicationV2 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getpriorityEngagementCommunicationV2',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getlevel04communications',
      {
        ID: id,
        Level: level,
      }
    )
    if (isEmpty(result)) {
      return null
    }

    const priorityRes = await priorityEngagementLogic(
      id,
      level,
      result,
      sequelize
    )

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getpriorityEngagementCommunicationV2',
      id,
      level,
    })

    if(priorityRes == null) {
    return null;
    }else{
    const uniqueTitles = priorityRes
      ? [...new Set(priorityRes.map((item) => item.Title))].join(', ')
      : null
    const uniqueId = priorityRes
      ? [...new Set(priorityRes.map((item) => item.CommunicationID))].join(', ')
      : null
      
    const projectId = uniqueId
      ? [...new Set(result.filter(item => uniqueId.includes(item.CommunicationID)).map(item => item.projectId))].join(', ')
      : null;
    
    return { id: uniqueId, name: uniqueTitles, projectId: projectId }
  }  
  } catch (error) {
    error.message =
      '{funcname:getpriorityEngagementCommunicationV2,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

module.exports.getFatigueCommunicationV3 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getFatigueCommunicationV2',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getfaitguecommunications',
      {
        ID: id,
        Level: level,
      }
    )

    if (!result.length) {
      return null
    }

    const response = {
      highestFatigue: {},
      top5FatigueShg: [],
    }   
    
      const fatigueRes = await fatigueCommLogicV2(
        id,
        level,
        result,
        response,
        sequelize
      )
    
    
    webjobAppInsightLogger.trackTrace({
      message: 'Completed getFatigueCommunicationV2',
      id,
      level,
    })

    return fatigueRes == null ||
      fatigueRes.highestFatigue.name == undefined
      ? null
      : {
          id: fatigueRes.highestFatigue.id,
          name: fatigueRes.highestFatigue.name,
        }
  } catch (error) {
    error.message =
      '{funcname:getFatigueCommunicationV2,message:' + stringify(error) + '}'
    throw error
  }
}

module.exports.getCompletedCommunication = async (
  id,
  level,
  sequelize,
  period,
  ctx = '',
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getCompletedCommunication',
      id,
      level,
    })

    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getcompletedcommunicationandlevel04',
      {
        ID: id,
        Level: level,
        period,
      }
    )  

    if (isEmpty(result)) {
      return null
    }

    const completedRes = await completedCommunicationLogic(
      id,
      level,
      result,
      sequelize
    )

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getCompletedCommunication',
      id,
      level,
    })

    if(completedRes == null) {
    return null;
    }else{
  return {
    communicationCount : result.length,
    data: completedRes,
  }
  }  
  } catch (error) {
    error.message =
      '{funcname:getCompletedCommunication, message:' +
      stringify(error) +
      '}'
    throw error
  }
}

module.exports.getDelayedCommunication = async (
  id,
  level,
  sequelize,
  ctx = '',
) => {
  try {
    const result = await sequelize.query(
      'EXEC usp_getdelayedcommunication :id, :level',
      {
        replacements: { id, level },
        type: sequelize.QueryTypes.SELECT,
      }
    )

   
    if (isEmpty(result)) {
      return null
    }

    const completedRes = await completedCommunicationLogic(
      id,
      level,
      result,
      sequelize
    )

    if(completedRes == null) {
      return null;
      }else{
    return {
      communicationCount : result.length,
      data: completedRes,
    }
    }
  } catch (error) {
    console.error('Error fetching delayed communications:', error)
    throw error
  }
}

module.exports.getUpcomingCommunication = async (
  id,
  level,
  sequelize,
  period,
  ctx = '',
) => {
  try {
    const result = await sequelize.query(
      'EXEC usp_getupcomingcommunication :id, :level, :period',
      {
        replacements: { id, level, period },
        type: sequelize.QueryTypes.SELECT,
      }
    )

   
    if (isEmpty(result)) {
      return null
    }

    const completedRes = await completedCommunicationLogic(
      id,
      level,
      result,
      sequelize
    )

    if(completedRes == null) {
      return null;
      }else{
    return {
      communicationCount : result.length,
      data: completedRes,
    }
    }
  } catch (error) {
    console.error('Error fetching delayed communications:', error)
    throw error
  }
}