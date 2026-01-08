const { updateStatus } = require("../controller/UpdateStatusForFileProcessingTable");

module.exports = async function (context, bulkuploadUpdateStatusForTimeout) {
    try {
        const timeStamp = new Date().toISOString();
        context.log(`Current timestamp: ${timeStamp}`);

        await updateStatus(context);

        if (bulkuploadUpdateStatusForTimeout.isPastDue) {
            context.log('Timer bulkuploadUpdateStatusForTimeout is Interrupted!');
        }

        context.log(' timer bulkuploadUpdateStatusForTimeout trigger function ran successfully!', timeStamp);

    } catch (err) {
        context.log('An unexpected error occurred in bulkuploadUpdateStatusForTimeout:', err);
    }
}