// async/await utility function for more elegant handling of failures
const asyncAwaitHandler = async (promise) => {
    try {
        const response = await promise
        return { error: null, response }
    } catch (error) {
        return Promise.resolve({ error, response: null })
    }
}

module.exports = {
    asyncAwaitHandler,
}
