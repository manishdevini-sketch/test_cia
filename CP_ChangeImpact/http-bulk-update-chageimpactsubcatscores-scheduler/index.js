const sequelize = require('../config/database')
const { processAIPythonresponse } = require('../controller/ChangeImpactUploadController')
const { TIMER_SCHEDULE } = require('../config');
const crypto = require('crypto');
module.exports = async function (context, myTimer) {
  var timeStamp = new Date().toISOString();
  context.log('ChangeImpact Sub Category Scores Update triggered')
  context.log(new Date().toISOString(),'ChangeImpact Sub Category Scores Update started')
  try {
      if (TIMER_SCHEDULE!=='false') {
        console.log("ChangeImpact Sub Category Scores Update is ON")
        const activeRowStatusUid = '00100000-0000-0000-0000-000000000000';
        await processChangeImpacts(activeRowStatusUid);
      }
      else {
        console.log("ChangeImpact Sub Category Scores Update is OFF")
      }
        
      async function processChangeImpacts(activeRowStatusUid) {
          try {
              const locationData = await sequelize.query(
                  `SELECT TOP 100
                  CI.*, NULL AS EmployeeExperience, NULL AS Leadership, NULL AS CultureBehaviorChange, 
                NULL AS LearningSkilling, NULL AS IDE, NULL AS ProcessProcedures, NULL AS RolesResponsibilities,
                NULL AS WorkingWays, NULL AS Sustainability, NULL AS Governance, NULL AS OrgDesign,
                NULL AS OpModel, NULL AS DataAnalytics, NULL AS InsightsReporting, NULL AS Security,
                NULL AS SystemPlatform, NULL AS ToolsTemplate
              FROM 
                  [dbo].[ChangeImpact] CI
              LEFT JOIN 
                  [dbo].[ChangeImpactSubCategoriesScores] CIS
                  ON CIS.ChangeImpactUId = CI.ChangeImpactUId
              WHERE
                CI.RowStatusUId = :activeRowStatusUid
                AND (CI.AIProcess IS NULL OR CI.AIProcess = '')
                  AND (
                      CIS.ChangeImpactUId IS NULL
                      OR (
                          CIS.EmployeeExperience IS NULL 
                          OR CIS.Leadership IS NULL 
                          OR CIS.CultureBehaviorChange IS NULL 
                          OR CIS.LearningSkilling IS NULL 
                          OR CIS.IDE IS NULL 
                          OR CIS.ProcessProcedures IS NULL 
                          OR CIS.RolesResponsibilities IS NULL 
                          OR CIS.WorkingWays IS NULL 
                          OR CIS.Sustainability IS NULL 
                          OR CIS.Governance IS NULL 
                          OR CIS.OrgDesign IS NULL 
                          OR CIS.OpModel IS NULL 
                          OR CIS.DataAnalytics IS NULL 
                          OR CIS.InsightsReporting IS NULL 
                          OR CIS.Security IS NULL 
                          OR CIS.SystemPlatform IS NULL 
                          OR CIS.ToolsTemplate IS NULL
                      )
                      AND CIS.RowStatusUId = :activeRowStatusUid
                  )`,
                  {
                    replacements: { activeRowStatusUid },
                    type: sequelize.QueryTypes.SELECT,
                  }
              );
          
              // If any rows are found, update the AIProcess column for those rows
              if (locationData.length > 0) {
                  // Extract the UIds from the selected rows
                  const changeImpactUIds = locationData.map(row => row.ChangeImpactUId);
              
                  // Update the AIProcess column to 'Processing' for these rows
                  await sequelize.query(
                      `UPDATE [dbo].[ChangeImpact]
                      SET AIProcess = 'Processing'
                      WHERE ChangeImpactUId IN (:changeImpactUIds)`,
                      {
                          replacements: { changeImpactUIds },
                          type: sequelize.QueryTypes.UPDATE,
                      }
                  );
              
                  // Process the data in batches of 5
                  for (let i = 0; i < locationData.length; i += 5) {
                      const batch = locationData.slice(i, i + 5); // Get a slice of 5 records
                      const randomString = crypto.randomBytes(5)
                            .toString('base64')
                            .replace(/[^a-zA-Z0-9]/g, '')
                            .substring(0, 5);
                      await processAIPythonresponse(batch, context, randomString)
                  }
              
                  // Log the updated data
                  context.log(locationData);
              } else {
                  context.log('No records found for the specified criteria.');
              }
          } catch (err) {
              console.error('Error processing change impacts:', err);
          }
      }
      
      if (myTimer.isPastDue) {
          context.log('ChangeImpact Sub Category Scores Update Interrupted');
      } 
  }
  catch (err) {
      console.error('An unexpected error occurred:', err);
  }
};