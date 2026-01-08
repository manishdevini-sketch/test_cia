const {
  LOCATION_LEVEL,
  StakeholderGroup,
  DATE_FORMAT
} = require('../config/constant');
const ClientLabelMapping = require('../model/ClientLabelMapping');
const { isEmpty } = require('lodash');
const moment = require('moment');

// Function to remove spaces and slashes from keys
const transformKeys = (obj) => {
  const newObj = {};
  for (const key in obj) {
    const newKey = key
      .replace(/[ /]/g, '') // Remove spaces and slashes
      .replace(/\((?:[^)(]|\((?:[^)(]|\([^)(]*\))*\))*\)/g, '');  // Remove data inside round brackets

    newObj[newKey] = obj[key];
  }
  return newObj;
};

// To check whether the JSON is valid or not
function isJSONValid(jsonString) {
  try {
    JSON.parse(jsonString);
    return true;
  } catch (error) {
    return false;
  }
}

function parseJSON(data) {
  try {
    return JSON.parse(data);
  } catch (error) {
    return null;
  }
}

const getClientLabels = async (clientId) => {
  try {
    const labels = await ClientLabelMapping.findAll({
      attributes: ['Field', 'LabelName'],
      where: {
        clientUId: clientId,
        RowStatusUid: '00100000-0000-0000-0000-000000000000',
      },
    });

    if (isEmpty(labels)) {
      throw new Error('No Labels Found!');
    }

    const labelsObj = {};
    const fieldMappings = {
      [LOCATION_LEVEL.Location1]: LOCATION_LEVEL.Location1,
      [LOCATION_LEVEL.Location2]: LOCATION_LEVEL.Location2,
      [LOCATION_LEVEL.Location3]: LOCATION_LEVEL.Location3,
      [StakeholderGroup.STAKEHOLDER_GROUP_FIELD]:
        StakeholderGroup.STAKEHOLDER_GROUP_FIELD,
      [StakeholderGroup.LEVEL1]: StakeholderGroup.LEVEL1,
      [StakeholderGroup.LEVEL2]: StakeholderGroup.LEVEL2,
      [StakeholderGroup.LEVEL3]: StakeholderGroup.LEVEL3,
    };

    labels.forEach((element) => {
      const field = fieldMappings[element.Field];
      if (field) {
        labelsObj[field] = element.LabelName;
      }
    });

    const requiredFields = [
      LOCATION_LEVEL.Location1,
      LOCATION_LEVEL.Location2,
      LOCATION_LEVEL.Location3,
      StakeholderGroup.STAKEHOLDER_GROUP_FIELD,
      StakeholderGroup.LEVEL1,
      StakeholderGroup.LEVEL2,
      StakeholderGroup.LEVEL3,
    ];

    if (requiredFields.some((field) => !labelsObj[field])) {
      throw new Error('Missing Labels!');
    }

    return labelsObj;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

function hasValidDate(date) {
  return moment(date, DATE_FORMAT.ISO_FORMAT, true).isValid()
};

function calculateOffsetFromUtc(utcDateString) {
  // Parse the given UTC date (converted from midnight local time)
  const utcDate = new Date(utcDateString); // UTC date object
  
  // Adjust the UTC date by subtracting the time zone offset
  // Step 1: Create a new date object and set its time to midnight
  const localMidnightUtcEquivalent = new Date(utcDate);
  
  // Set the local time to midnight in UTC by "removing" the time portion
  localMidnightUtcEquivalent.setUTCHours(0, 0, 0, 0); // Set UTC midnight
  
  // Calculate the offset in milliseconds between the original UTC date and the "midnight equivalent" UTC
  const offsetInMilliseconds = utcDate.getTime() - localMidnightUtcEquivalent.getTime();
  
  // Convert the offset from milliseconds to hours and minutes
  const offsetInMinutes = offsetInMilliseconds / (1000 * 60);
  const offsetInHours = Math.floor(offsetInMinutes / 60);
  const offsetMinutes = Math.abs(offsetInMinutes % 60);
  
  // Determine the sign (+ or -)
  const offsetSign = offsetInMinutes > 0 ? "+" : "-";
  
  // Format the offset in ±hh:mm format
  return `${offsetSign}${String(Math.abs(offsetInHours)).padStart(2, '0')}:${String(Math.abs(offsetMinutes)).padStart(2, '0')}`;

}

function convertUtcToLocal(utcDateString, offset) {
  // Parse the UTC date string into a Date object
  const utcDate = new Date(utcDateString); // This is in UTC

  // Validate the offset string format (e.g., "+05:30", "-04:00")
  const offsetRegex = /^([+-])(\d{2}):?(\d{2})$/;
  const match = offset.match(offsetRegex);

  if (!match) {
      throw new Error("Invalid offset format. Expected format is ±hh:mm.");
  }

  // Extract the components from the offset
  const [ , sign, hours, minutes ] = match;

  // Convert the offset to minutes
  const offsetInMinutes = (parseInt(hours) * 60) + parseInt(minutes);

  // Adjust the offset based on the sign (+ or -)
  const offsetInMilliseconds = sign === '+' ? offsetInMinutes * 60 * 1000 : -offsetInMinutes * 60 * 1000;

  // Add the offset to the UTC date
  const localDate = new Date(utcDate.getTime() + offsetInMilliseconds);

  // Format the resulting local date as a string (e.g., "2024-10-18T05:30:00")
  // Remove the "Z" to match the local format

  return localDate.toISOString().slice(0, 19);
}

module.exports = {
  isJSONValid,
  transformKeys,
  parseJSON,
  getClientLabels,
  hasValidDate,
  calculateOffsetFromUtc,
  convertUtcToLocal
};
