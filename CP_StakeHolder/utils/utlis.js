// Function to remove spaces and slashes from keys
const transformKeys = (obj) => {
    const newObj = {}
    for (const key in obj) {
        const newKey = key
            .replace(/[ /:]/g, '') // Remove spaces and slashes
            .replace(/\([^)]*\)/g, '') // Remove data inside round brackets
        newObj[newKey] = obj[key]
    }
    return newObj
}

// To check whether the JSON is valid or not
function isJSONValid(jsonString) {
    try {
        JSON.parse(jsonString)
        return true
    } catch (error) {
        return false
    }
}

function formatNumberWithLeadingZeros(number) {
    let numberString = number.toString()
    while (numberString.length < 4) {
        numberString = '0' + numberString
    }
    return numberString
}

const removeBackslashes = (str) => (str ? str.replace(/[\r\n]/g, '') : null)

module.exports = {
    isJSONValid,
    transformKeys,
    removeBackslashes,
    formatNumberWithLeadingZeros,
}
