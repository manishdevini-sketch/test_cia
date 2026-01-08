/* eslint-disable sonarjs/prefer-immediate-return */
const { getBlobService } = require('../utils/blob-client')
const constant = require('../config/constant')
const { replace } = require('lodash')
const { CustomError } = require('@cp/common/src/errors')
const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')

const resMiddlewareToHandleFile = async (context) => {
  const fileBuffer = context.res.query
  if (Buffer.isBuffer(fileBuffer)) {
    const fileBase = replace(context.req.query.fileName, ' ', '_').split('.')
    const fileBaseName = fileBase[0]
    const file = `${fileBaseName}_BulkUpload_Error.xlsm`
    context.res.headers = {
      'Content-Type': 'application/vnd.ms-excel',
      'Content-Disposition': `attachment; filename=${file}`,
    }
  }
}

const fileDownload = async (fileName, ctx) => {
  const blobService = getBlobService()
  const blobData = blobService.getBlobFromContainer(
    constant.CONTAINER_NAMES.Error,
    fileName
  )

  const file = await blobData.downloadToBuffer()
  return file
}

const fileUpload = async(jsonData,userInfoId) =>{
  try{
    const rs = await sequelize.query(
      `EXEC [usp_level04andcommsfileupload]  @jsonData=:jsonData,@topic=:topic,@userInfoUId=:userInfoUId`,
      {
        replacements: { jsonData: JSON.stringify(jsonData),topic: 'STAKEHOLDER',userInfoUId: userInfoId },
        type: Sequelize.QueryTypes.RAW,
      }
    )

  if(rs[0][0]?.error)
  {
    const jsonError = JSON.parse(rs[0][0]?.error)
    throw new CustomError(jsonError[0]?.message, jsonError[0]?.status, {
      success: false,
      error: jsonError[0]?.message,
    }) 
  }
  const jsonresult = JSON.parse(rs[0][0]?.success) 
  if(jsonresult){
  const result = JSON.parse(rs[0][0]?.data)
  return result
  }
    return result
  }catch(error){
     throw new CustomError(error.message, error.status, {
          success: false,
          error: error.message,
        })
  }
}

const fileStatus = async (projectId, userInfoId) => {
  try {
    const rs = await sequelize.query(
      `Select top 1 * from FileProcessingDetail where ProjectUId=:projectUId and CreatedBy=:userInfoUId and Topic=:topic order by fileprocessingdetailid desc`,
      {
        replacements: {
          projectUId: projectId,
          topic: 'STAKEHOLDER',
          userInfoUId: userInfoId,
        },
        type: Sequelize.QueryTypes.RAW,
      }
    )

    if (rs[0].length === 0) {
      return null
    }
    const resultStatus = rs[0][0]?.Status

    if (
      resultStatus === 'Draft' ||
      resultStatus === 'Completed' ||
      resultStatus === 'InProgress'
    ) {
      return {  status: resultStatus,
        fileProcessingDetailId: rs[0][0]?.FileProcessingDetailUId,
        progressIndicator: rs[0][0]?.ProgressIndicator,
       }
    } else if (resultStatus === 'Failed') {
      return {
        status: resultStatus,
        errorFileName: rs[0][0]?.errorfile,
        successRecordCount: rs[0][0]?.SuccessRecordsCount,
        failedRecordCount: rs[0][0]?.FailedRecordsCount,
        fileProcessingDetailId: rs[0][0]?.FileProcessingDetailUId,
        progressIndicator: rs[0][0]?.ProgressIndicator,
      }
    }

    // return rs[0]
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    })
  }
}

module.exports = {
  fileDownload,
  resMiddlewareToHandleFile,
  fileUpload,
  fileStatus
}
