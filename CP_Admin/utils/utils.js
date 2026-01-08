const { CustomError } = require('@cp/common')
const constant = require('../config/constant')
const { joiErrMsg } = require('../config/constant')
/**
 * This function validate the dates of program
 * @param {*} phases of a program
 * @returns error if any
 */

function dateValidation(phases) {
  phases?.forEach((phase, i) => {
    const { startDate, endDate, milestones } = phase

    if (startDate && endDate && startDate > endDate) {
      throwError(
        `phase ${i + 1} startDate should be less than endDate`,
        `Error in phase ${i + 1}: startDate is greater than endDate`
      )
    }

    if (milestones && milestones.length > 0) {
      milestones?.forEach((milestone, j) => {
        // milestone date validation
        if (
          (milestone.eventDate &&
            startDate &&
            milestone.eventDate < startDate) ||
          (milestone.eventDate && endDate && milestone.eventDate > endDate)
        ) {
          throwError(
            'Milestone date should be within the associated phases range.',
            `Error in phase ${i + 1}, milestone ${j + 1
            }: Milestone date should be within the associated phase's range.`
          )
        }
      })
    }
  })
}

function throwError(message, reason) {
  throw new CustomError(reason, 422, {
    success: false,
    error: message,
  })
}

const checkingDuplicates = (values, name) => {
  const valueArr = values.map(function (item) {
    return item[name]
  })
  return valueArr.some(function (item, idx) {
    return valueArr.indexOf(item) != idx
  })
}

const validateKeys = (data, allowedParamList, path) => {
  const dataKeys = Object.keys(data)
  const unknownParameters = dataKeys.filter(
    (key) => !allowedParamList.includes(key)
  )

  if (unknownParameters.length > 0) {
    throw new CustomError('Invalid data provided in ' + path, 400, {
      success: false,
      error: 'Invalid data provided',
    })
  }
}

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

// camelcase converter
function toCamelCase(str) {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, function (word, index) {
      return index === 0 ? word.toLowerCase() : word.toUpperCase()
    })
    .replace(/\s+/g, '')
}

function containsDisallowedChars(inputString, disallowedChars) {
  const regex = new RegExp(`[${disallowedChars.join('')}]`)
  return regex.test(inputString)
}

const validateTextFields = (body, level) => {
  const validateField = (fieldValue, fieldName) => {
    const pattern = constant.ALPHA_NUMERIC_PATTERN

    const isValid = pattern.test(fieldValue)
    if (!isValid) {
      throw new CustomError(
        fieldName + ': ' + joiErrMsg.InvalidAlphaNumericInputMessage,
        422,
        {
          success: false,
          error: fieldName + ': ' + joiErrMsg.InvalidAlphaNumericInputMessage,
        }
      )
    }
  }

  // Validate phases and their milestones
  if (Array.isArray(body.phases)) {
    body.phases.forEach((phase) => {
      validateField(phase.name, 'phase name')

      if (Array.isArray(phase.milestones)) {
        phase.milestones.forEach((milestone) => {
          validateField(milestone.name, 'milestone name')
        })
      }
    })
  }

  if (level === constant.levels.PROJECT && Array.isArray(body.workstreams)) {
    body.workstreams.forEach((workstream) => {
      validateField(workstream.name, 'workstream name')
      validateField(workstream.identityLead, 'workstream identityLead')
    })
  }
}

const handleMultilineAndTab = async (obj, converterFunction) => {
  return {
    ...obj,
    description: obj.description ? converterFunction(obj.description) : null,
  }
}

const validateNotEmptyOrWhitespace = (value, helpers) => {
  const fieldName = helpers.state.path[0];
  if (value === null || value.trim() === '') {
    return helpers.message(`${fieldName} cannot be empty/null.`);
  }
  return value;
};

const capitalizeWithoutRemovingSpecialChars = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

const sortResultsByName = (results) => {

  return results ? results?.sort((a, b) => {
    const aValue = a.name || a.Label || "";
    const bValue = b.name || b.Label || "";
    return aValue.localeCompare(bValue);
  }) : null;
};

/**
* function to get multiplying factor
* @param {*} max
* @returns
*/
const getMultiplyingFactor = async (max) => {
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

const findMinMaxValues = async (resultsArr) => {
  const minMaxObj = {}

  resultsArr.forEach((result) => {
    for (const [category, value] of Object.entries(result.subCategories)) {
      if (!minMaxObj[category]) {
        minMaxObj[category] = { min: value, max: value }
      } else {
        minMaxObj[category].min = Math.min(minMaxObj[category].min, value)
        minMaxObj[category].max = Math.max(minMaxObj[category].max, value)
      }
    }
  })
  return minMaxObj
}

const getMostImpactedSubCategory = async (resultsArr, minMaxObj) => {
  return resultsArr.map((result) => {
    const normalizedScore = {}
    for (const [category, value] of Object.entries(result.subCategories)) {
      const { min, max } = minMaxObj[category]
      if (min === max) {
        normalizedScore[category] = 0
      } else {
        const raw = (value - min) / (max - min)
        normalizedScore[category] = raw * 5
      }
    }

    const sortedNormalizedScore = Object.entries(normalizedScore)
      .sort((a, b) => {
        if (b[1] === a[1]) {
          const priority = [
              'Leadership', 
              'Culture and behavior',
              'Roles and responsibilities',
              'Learning and skilling',
              'Operating model',
              'Systems and platforms',
              'Ways of working',
              'Organizational design',
              'Employee experience', 
              'Process and procedures', 
              'Governance', 
              'Security', 
              'Data and analytics', 
              'Insights and reporting', 
              'Inclusion and diversity', 
              'Sustainability', 
              'Tools and templates'
          ]
          return priority.indexOf(a[0]) - priority.indexOf(b[0])
        }
        return b[1] - a[1]
      })
      .map(([category, value]) => ({ category, value }))

    const mostImpactedSubCategory = sortedNormalizedScore[0].category
    delete result.subCategories

    return {
      ...result,
      mostImpactedSubCategory,
    }
  })
}

module.exports = {
  dateValidation,
  validateKeys,
  checkingDuplicates,
  isJSONValid,
  transformKeys,
  toCamelCase,
  containsDisallowedChars,
  validateTextFields,
  handleMultilineAndTab,
  validateNotEmptyOrWhitespace,
  capitalizeWithoutRemovingSpecialChars,
  sortResultsByName,
  getMultiplyingFactor,
  findMinMaxValues,
  getMostImpactedSubCategory,
}
