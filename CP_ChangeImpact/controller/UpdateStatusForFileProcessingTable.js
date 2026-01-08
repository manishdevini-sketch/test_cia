const mssqlDB = require('../config/mssqldatabase');


const updateStatus = async (context) => {
    try {
        const result = await mssqlDB.executeQuery(`update CIFileProcessingDetail set status='Failed',ModifiedOn = GETDATE() where modifiedOn < DATEADD(HOUR, -1, GETDATE()) and status not in ('Failed', 'Seen','Completed')`);
        console.log('Stored Procedure executed successfully:');
        return result; 
    } catch (err) {
        console.error('Error executing stored procedure:', err);
        throw err; 
    } 
};

module.exports = {
    updateStatus,
};
