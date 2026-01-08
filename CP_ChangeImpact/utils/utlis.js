const constant = require('../config/constant')
const ClientLabelMapping = require('../models/ClientLabelMapping')
const { isEmpty } = require('lodash')
const { convertToNewLine } = require('@cp/common')

// Function to remove spaces and slashes from keys
const transformKeys = (obj) => {
  const newObj = {}
  for (const key in obj) {
    const newKey = key
      .replace(/[ /:-]/g, '') // Remove spaces, hypen and slashes
      .replace(/\([^)]*\)/g, '') // Remove data inside round brackets
    newObj[newKey] = obj[key]
  }
  return newObj
}

// Define a custom validation function for filename format
const isCSVFilename = (value, helpers) => {
  if (typeof value !== 'string') {
    return helpers.error('any.invalid')
  }

  if (!value.endsWith('.csv')) {
    return helpers.error('any.invalid')
  }

  return value // If validation passes, return the value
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

const getClientLabels = async (clientId) => {
  const labels = await ClientLabelMapping.findAll({
    attributes: ['Field', 'LabelName'],
    where: {
      clientUId: clientId,
      RowStatusUId: '00100000-0000-0000-0000-000000000000',
    },
  })

  if (isEmpty(labels)) {
    throw new Error('No Labels Found!')
  }

  const labelsObj = {}
  const requiredFields = [
    constant.LOCATION_LEVEL.Location1,
    constant.LOCATION_LEVEL.Location2,
    constant.LOCATION_LEVEL.Location3,
    constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD,
    constant.BPH_LEVEL.ProcessLevel1,
    constant.BPH_LEVEL.ProcessLevel2,
    constant.BPH_LEVEL.ProcessLevel3,
    constant.CLIENT_LABEL.Level01,
    constant.CLIENT_LABEL.Level02,
    constant.CLIENT_LABEL.Level03,
  ]

  labels.forEach(({ Field, LabelName }) => {
    if (requiredFields.includes(Field)) {
      labelsObj[Field] = LabelName
    }
  })

  const missingFields = requiredFields.filter((field) => !labelsObj[field])

  if (missingFields.length > 0) {
    throw new Error('Missing Labels!')
  }

  return labelsObj
}

const getNotesValue = (notes) => {
  return notes ? notes.map(note => {
    if (typeof note.noteText === 'string') {
      note.noteText = convertToNewLine(note.noteText)
    }
    return note
  }) : null
}

function getNotesValueV2(notes) {
  if (notes === null) {
    return null;
  }
  if (typeof notes !== 'object') {
    notes = {};
  }
  return notes;
}

function getNotesValueV3(notes) {

  if (notes === null) {
    return null;
  }
  let notedata = JSON.parse(notes)
   if (notedata && typeof notedata[0]  !== 'object') {
    notedata = {};
   }
  
  return  notedata[0]
}


module.exports = {
  isJSONValid,
  transformKeys,
  isCSVFilename,
  getClientLabels,
  getNotesValue,
  getNotesValueV2,
  getNotesValueV3
}
