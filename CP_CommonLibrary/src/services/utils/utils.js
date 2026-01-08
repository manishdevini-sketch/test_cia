const constant = require('../../enum/constant');

module.exports.stringify = (error) => {
    if (
      error === null ||
      (typeof error !== "object" && typeof error !== "function")
    ) {
      throw new TypeError();
    }
  
    let name = error.name;
    name = name === undefined ? "Error" : `${name}`;
  
    let msg = error.message;
    msg = msg === undefined ? "" : `${msg}`;
    if (name === "") {
      return msg;
    }
    if (msg === "") {
      return name;
    }
  
    let stack = error.stack;
    stack = stack === undefined ? "" : `${stack}`;
  
    return `${name}: ${msg}: stack: ${stack}`;
}

module.exports.calculateImpactLevel = (value) =>{
    switch (true) {
      case value === 0:
        return "No Impact";
      case value > 0 && value <= 1:
        return "Very Low";
      case value <= 2:
        return "Low";
      case value <= 3:
        return "Medium";
      case value <= 4:
        return "High";
      default:
        return "Very High";
    }
  }

  /**
 * function to get multiplying factor
 * @param {*} max
 * @returns
 */
module.exports.getMultiplyingFactor = (max) => {
  if (max >= constant.ONE && max <= constant.TEN) {
    return 1;
  } else if (max >= constant.ELEVEN && max <= constant.FIFTY) {
    return 2;
  } else if (max >= constant.FIFTYONE && max <= constant.HUNDRED) {
    return 3;
  } else if (max >= constant.HUNDREDONE && max <= constant.FIVEHUNDRED) {
    return 4;
  } else if (max >= constant.FIVEHUNDREDONE && max <= constant.TWOTHOUSAND) {
    return 5;
  } else if (max >= constant.TWOTHOUSANDONE && max <= constant.FIVETHOUSAND) {
    return 6;
  } else {
    return 0;
  }
};

module.exports.convertToNewLine = (value) => {
  if (value !== undefined && value !== null) {
  return value?.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r')
  }
  return value
}

module.exports.replaceSpaces = (value) => {
  if (value !== undefined && value !== null) {
  return value?.replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\r/g, '\\r')
  }
  return value
}

module.exports.isValidGUID =(guid)=> {
  const regex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
  return regex.test(guid);
}