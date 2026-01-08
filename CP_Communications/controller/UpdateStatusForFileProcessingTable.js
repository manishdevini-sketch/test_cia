const mssqlDB = require('../config/mssqldatabase');

const updateStatus = async (context) => {
    try {
        const request = await mssqlDB.getRequest(); 
        const result = await request.query(`update fileprocessingdetail set status='Failed',ModifiedOn = GETDATE() where modifiedOn < DATEADD(HOUR, -1, GETDATE()) and status not in ('Failed', 'Seen','Completed')`);
        console.log('Stored Procedure executed successfully:');
        return result; 
    } catch (err) {
        console.error('Error executing stored procedure:', err);
        throw err; 
    } 
};

module.exports = {
    updateStatus
};
