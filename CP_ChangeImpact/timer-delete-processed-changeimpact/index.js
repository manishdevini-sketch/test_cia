const { deleteProcessedIntermediateChangeImpact } = require("../controller/DeleteProcessedChangeImpactController");
console.log('Starting timer-delete-processed-changeimpact function...');


module.exports = async function (context, deleteIntermediateCITimer) {
    try {
        const timeStamp = new Date().toISOString();
        context.log(`Current timestamp: ${timeStamp}`);

        context.log('Attempting to delete processed intermediate change impact...');

        await deleteProcessedIntermediateChangeImpact(context);

        if (deleteIntermediateCITimer.isPastDue) {
            context.log('Delete deleteProcessedIntermediateChangeImpact is Interrupted!');
        }

        context.log('timer-delete-processed-changeimpact timer trigger function ran successfully!', timeStamp);

    } catch (err) {
        context.log('An unexpected error occurred:', err);
    }
};
