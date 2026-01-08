-- This file contains SQL statements that will be executed before the build script.
-- commenting as this script is not required
/*IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Communication' AND COLUMN_NAME = 'Completiondate')
BEGIN
    ALTER TABLE Communication
    DROP COLUMN Completiondate;
END*/

DROP PROCEDURE IF EXISTS [dbo].[usp_ci_getdetailsdata];  
