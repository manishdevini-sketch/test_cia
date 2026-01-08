const mssqlDB = require('../config/mssqldatabase');

const deleteProcessedIntermediateComms = async (context) => {
    try {
        const request = await mssqlDB.getRequest(); 
        const result = await request.execute('[usp_deleteprocessedcommsintermediatedata]');
        console.log('Stored Procedure executed successfully:');
        return result; 
    } catch (err) {
        console.error('Error executing stored procedure:', err);
        throw err; 
    } 
};

module.exports = {
    deleteProcessedIntermediateComms
};
