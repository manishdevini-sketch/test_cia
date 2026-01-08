const moment = require('moment');
const {DATE_FORMAT} = require('./config/constant');

function toCamelCase(str) {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, function (word, index) {
      return index === 0 ? word.toLowerCase() : word.toUpperCase()
    })
    .replace(/\s+/g, '')
}

function hasValidDate(date) {
  // const dateFormat = moment(date, DATE_FORMAT.ISO_FORMAT, true);
  // const diffDateFormat = moment(date)
  return moment(date, DATE_FORMAT.ISO_FORMAT, true).isValid()
}

module.exports = { toCamelCase, hasValidDate}
