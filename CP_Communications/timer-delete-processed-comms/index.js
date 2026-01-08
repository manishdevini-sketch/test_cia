const { deleteProcessedIntermediateComms } = require("../controller/DeleteProcessedCommsController");
console.log('Starting timer-delete-processed-comms function...');

module.exports = async function (context, deleteIntermediateCommsTimer) {
    try {
        const timeStamp = new Date().toISOString();
        context.log(`Current timestamp: ${timeStamp}`);

        await deleteProcessedIntermediateComms(context);

        if (deleteIntermediateCommsTimer.isPastDue) {
            context.log('Delete ProcessedIntermediateComms is Interrupted!');
        }

        context.log('timer-delete-processed-comms timer trigger function ran successfully!', timeStamp);

    } catch (err) {
        context.log('An unexpected error occurred:', err);
    }
};
