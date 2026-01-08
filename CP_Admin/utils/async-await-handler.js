// async/await utility function for more elegant handling of failures
const asyncAwaitHandler = async (promise) => {
  return promise
    .then((response) => ({ error: null, response }))
    .catch((error) => Promise.resolve({ error, response: null }))
}

module.exports = {
  asyncAwaitHandler,
}
