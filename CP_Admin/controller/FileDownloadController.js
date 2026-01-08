/* eslint-disable sonarjs/prefer-immediate-return */
const { CustomError } = require('@cp/common/src/errors')
const { executeQuery } = require('../config/mssqldatabase');
const sql = require('mssql');
const constant = require('../config/constant');

const fileStatus = async (projectId, userInfoId) => {
  return {
    "stakeholder": await stakeholderFileStatus(projectId, userInfoId),
    "changeimpact": await changeImapctFileStatus(projectId, userInfoId),
    "communications": await communicationsFileStatus(projectId, userInfoId)
  };
};

const stakeholderFileStatus = async (projectId, userInfoId) => {
  try {

    const parameters = [
      { name: 'ProjectUId', type: sql.UniqueIdentifier, value: projectId },
    ];
    const query = `SELECT TOP 1 * FROM FileProcessingDetail 
            WHERE ProjectUId = @ProjectUId
            AND Topic = 'STAKEHOLDER'
            ORDER BY fileprocessingdetailid DESC`;

    const rs = await executeQuery(query, parameters);
    if (rs.length === 0) {
      return null;
    }
    const resultStatus = rs[0]?.Status;

    if (
      resultStatus === 'Draft' ||
      resultStatus === 'Completed' ||
      resultStatus === 'InProgress' ||
      resultStatus === 'Seen'
    ) {
      return {
        status: resultStatus,
        fileProcessingDetailId: rs[0]?.FileProcessingDetailUId,
        createdBy: rs[0]?.CreatedBy,
      };
    } else if (resultStatus === 'Failed') {
      return {
        status: resultStatus,
        errorFileName: rs[0]?.errorfile,
        successRecordCount: rs[0]?.SuccessRecordsCount,
        failedRecordCount: rs[0]?.FailedRecordsCount,
        fileProcessingDetailId: rs[0]?.FileProcessingDetailUId,
      };
    }

    return rs
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const changeImapctFileStatus = async (projectId, userInfoId) => {
  try {

    const parameters = [
      { name: 'ProjectUId', type: sql.UniqueIdentifier, value: projectId },
    ];
    const query = `SELECT TOP 1 * FROM CIFileProcessingDetail 
      WHERE ProjectUId = @ProjectUId
      ORDER BY fileprocessingdetailid DESC`;
            
    const rs = await executeQuery(query, parameters);
    if (rs.length === 0) {
      return null;
    }
    const resultStatus = rs[0]?.Status;

    if (
      resultStatus === 'Draft' ||
      resultStatus === 'Completed' ||
      resultStatus === 'InProgress' ||
      resultStatus === 'Seen'
    ) {
      return {
        status: resultStatus,
        fileProcessingDetailId: rs[0]?.FileProcessingDetailUId,
        createdBy: rs[0]?.CreatedBy,
      };
    } else if (resultStatus === 'Failed') {
      return {
        status: resultStatus,
        errorFileName: rs[0]?.errorfile,
        successRecordCount: rs[0]?.SuccessRecordsCount,
        failedRecordCount: rs[0]?.FailedRecordsCount,
        fileProcessingDetailId: rs[0]?.FileProcessingDetailUId,
      };
    }

    return rs
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const communicationsFileStatus = async (projectId, userInfoId) => {
  try {

    const parameters = [
      { name: 'ProjectUId', type: sql.UniqueIdentifier, value: projectId },
    ];
    const query = `SELECT TOP 1 * FROM FileProcessingDetail 
            WHERE ProjectUId = @ProjectUId
            AND Topic = 'COMMUNICATION'
            ORDER BY fileprocessingdetailid DESC`;
            
    const rs = await executeQuery(query, parameters);
    if (rs.length === 0) {
      return null;
    }
    const resultStatus = rs[0]?.Status;

    if (
      resultStatus === 'Draft' ||
      resultStatus === 'Completed' ||
      resultStatus === 'InProgress' ||
      resultStatus === 'Seen'
    ) {
      return {
        status: resultStatus,
        fileProcessingDetailId: rs[0]?.FileProcessingDetailUId,
        createdBy: rs[0]?.CreatedBy,
      };
    } else if (resultStatus === 'Failed') {
      return {
        status: resultStatus,
        errorFileName: rs[0]?.errorfile,
        successRecordCount: rs[0]?.SuccessRecordsCount,
        failedRecordCount: rs[0]?.FailedRecordsCount,
        fileProcessingDetailId: rs[0]?.FileProcessingDetailUId,
      };
    }

    return rs
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const fileUpload = async (jsonData, userInfoId) => {
  try {
    const topic = jsonData.topic;
    delete jsonData.topic;
    const query = `EXEC [usp_admintemplatefileupload] @jsonData, @topic, @userInfoUId`;
    const parameters = [
      { name: 'jsonData', type: sql.NVarChar, value: JSON.stringify(jsonData) },
       { name: 'topic', type: sql.NVarChar, value: topic },
      { name: 'userInfoUId', type: sql.NVarChar, value: userInfoId },
    ];

    const rs = await executeQuery(query, parameters);

    if (rs[0]?.error) {
      const jsonError = JSON.parse(rs[0]?.error);
      throw new CustomError(jsonError[0]?.message, jsonError[0]?.status, {
        success: false,
        error: jsonError[0]?.message,
      });
    }

    // Handle tabular data
    if (rs[0]?.adminFileProcessingDetailId) {
      return { adminFileProcessingDetailId: rs[0].adminFileProcessingDetailId };
    } else if (rs[0]?.message) {
      return { message: rs[0].message };
    }
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const fileUploadStatus = async (clientId, topic, userInfoId) => {
  try {
    const parameters = [
      { name: 'ClientUId', type: sql.UniqueIdentifier, value: clientId },
      { name: 'topic', type: sql.NVarChar(sql.MAX), value: topic },
      { name: 'userInfoUId', type: sql.UniqueIdentifier, value: userInfoId },
    ];
    const query = `SELECT TOP 1 * FROM AdminFileProcessingDetail 
            WHERE ClientUId = @ClientUId 
            AND CreatedBy = @userInfoUId 
            AND Topic = @topic 
            ORDER BY adminfileprocessingdetailid DESC`;

    const rs = await executeQuery(query, parameters);
    if (rs.length === 0) {
      return null;
    }
    const resultStatus = rs[0]?.Status;

    if (
      resultStatus === 'Draft' ||
      resultStatus === 'Completed' ||
      resultStatus === 'InProgress'
    ) {
      return {
        status: resultStatus,
        adminFileProcessingDetailId: rs[0]?.AdminFileProcessingDetailUId,
        progressIndicator: rs[0]?.ProgressIndicator,
      };
    } else if (resultStatus === 'Failed') {
      return {
        status: resultStatus,
        errorFileName: rs[0]?.errorfile,
        successRecordCount: rs[0]?.SuccessRecordsCount,
        failedRecordCount: rs[0]?.FailedRecordsCount,
        adminFileProcessingDetailId: rs[0]?.AdminFileProcessingDetailUId,
        progressIndicator: rs[0]?.ProgressIndicator,
      };
    }
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const updateFileProcessingDetailStatus = async (
  adminFileProcessingDetailUId,
  fileStatus,
  topic
) => {
 
  try {
    const query = `EXEC [usp_admintemplatefilestatusupdate] @adminFileProcessingDetailUId, @fileStatus, @topic`;
    const parameters = [    
      { name: 'adminFileProcessingDetailUId', value: adminFileProcessingDetailUId, type: sql.UniqueIdentifier },
      { name: 'fileStatus', value: fileStatus, type: sql.NVarChar },
      { name: 'topic', value: topic, type: sql.NVarChar },
    ];  
    const rs = await executeQuery(query, parameters);

    if (rs[0]?.error) {
      const jsonError = JSON.parse(rs[0]?.error);
      throw new CustomError(jsonError[0]?.message, jsonError[0]?.status, {
        success: false,
        error: jsonError[0]?.message,
      });
    }

    if (rs[0]?.Status === fileStatus) {
      return {
        message: "Success"
      };
    } 
  } catch (error) {
      throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const getNotificationStatus = async (projectId) => {
  try {
    const parameters = [
      { name: 'projectId', type: sql.UniqueIdentifier, value: projectId },
    ];

    // ..... for SHG and Communication
    const query1 = `SELECT TOP 1 fpd.*, u.Name, u.EmailId FROM FileProcessingDetail fpd
            INNER JOIN UserInfo u on u.UserInfoUId  = fpd.CreatedBy and u.RowStatusUId='00100000-0000-0000-0000-000000000000'
            WHERE fpd.ProjectUId = @projectId And fpd.Status != 'Seen' And fpd.NotificationStatus is NULL
            ORDER BY fpd.fileprocessingdetailid desc`;

    // ..... for CI
    const query2 = `SELECT TOP 1 fpd.*, u.Name, u.EmailId FROM CIFileProcessingDetail fpd
            INNER JOIN UserInfo u on u.UserInfoUId  = fpd.CreatedBy and u.RowStatusUId='00100000-0000-0000-0000-000000000000'
            WHERE fpd.ProjectUId = @projectId And fpd.Status != 'Seen' And fpd.NotificationStatus is NULL
            ORDER BY fpd.fileprocessingdetailid desc`;

    const rs1 = await executeQuery(query1, parameters);
    const rs2 = await executeQuery(query2, parameters); 

    if (rs1.length === 0 && rs2.length === 0) {
      return null;
    }

    if (rs1.length > 0 && rs2.length === 0) {
      return await getNotificationData(rs1[0]);
    }

    if (rs1.length === 0 && rs2.length > 0) {
      rs2[0].Topic = 'CHANGEIMPACT'; // Add the topic to the object to identify it as CHANGEIMPACT
      return await getNotificationData(rs2[0]);
    }

    if (rs1.length > 0 && rs2.length > 0) {
      rs2[0].Topic = 'CHANGEIMPACT'; // Add the topic to the object to identify it as CHANGEIMPACT
         // ....check return the data based on latest modified date..//
      const commAndSGModifiedDate1 = new Date(rs1[0]?.ModifiedOn);
      const ciModifiedDate2 = new Date(rs2[0]?.ModifiedOn);
       // Compare the two dates and return the latest one
    const objBasedOnDate = commAndSGModifiedDate1 > ciModifiedDate2 ? rs1[0] : rs2[0];
    return await getNotificationData(objBasedOnDate);
    }   
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const getNotificationData = async (response) => {
  return {
    name: response?.Name,
    emailId: response?.EmailId,
    fileProcessingDetailId: response?.FileProcessingDetailUId,
    projectId: response?.ProjectUId,
    topic: response?.Topic,
    status: response?.Status,
    createdBy: response?.CreatedBy,
    modifiedOn: response?.ModifiedOn,
  };  
}


const updateCiCommSgNotificationStatus = async (projectId, fileProcessingDetailId, topic) => {
  try {
    let tableName = '';
    let query = '';

    if (topic === constant.OptionsEnum.selectedTopic.CHANGEIMPACT) {   
      tableName = 'CIFileProcessingDetail';
      query = `
      UPDATE CIFileProcessingDetail 
      SET NotificationStatus = 'Seen'
      WHERE 
      FileProcessingDetailUId = @fileProcessingDetailId And
      ProjectUId = @projectId
      `;
    } else if (topic === constant.OptionsEnum.selectedTopic.STAKEHOLDER || topic === constant.OptionsEnum.selectedTopic.COMMUNICATION) {
      tableName = 'FileProcessingDetail';
      query = `
      UPDATE FileProcessingDetail
      SET NotificationStatus = 'Seen'
      WHERE 
      FileProcessingDetailUId = @fileProcessingDetailId And
      ProjectUId = @projectId And
      Topic = @topic
      `;
    } else {
      throw new Error('Invalid topic provided');
    }

    const parameters = [
      { name: 'projectId', value: projectId, type: sql.UniqueIdentifier },
      { name: 'fileProcessingDetailId', value: fileProcessingDetailId, type: sql.UniqueIdentifier },
      { name: 'topic', value: topic, type: sql.NVarChar },
    ];    

    const query1 = `
    Select FileProcessingDetailUId, NotificationStatus From ${tableName}  
    Where FileProcessingDetailUId = @fileProcessingDetailId
    `;

    await executeQuery(query, parameters);
    const rs = await executeQuery(query1, parameters);
    if (rs[0]?.NotificationStatus === constant.OptionsEnum.status.Seen) {
      return {
        message: "Success"
      };
    }

  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};


module.exports = {
  fileStatus,
  fileUpload,
  fileUploadStatus,
  updateFileProcessingDetailStatus,
  updateCiCommSgNotificationStatus,
  getNotificationStatus,
}
