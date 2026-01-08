const schemas = {
  'success-default': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Success message!',
      },
    },
  },
  'no-token': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Unauthorized. Access token is missing or invalid.',
      },
    },
  },
  'failed-token': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Forbidden.',
      },
    },
  },
  'bad-request': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Invalid data provided.',
      },
    },
  },
  'not-found': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Not Found',
      },
    },
  },
  'server-error': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'An error occurred.',
      },
    },
  },
  'file-not-found': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'File not found',
      },
    },
  },
  'file-size': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Invalid file size',
      },
    },
  },
  'file-format': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Invalid file Format',
      },
    },
  },
  'unprocess-entity': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Unknown data provided',
      },
    },
    required: ['success', 'error'],
  },
  riskLevel: {
    type: 'string',
    enum: ['TBD', 'Low', 'Medium', 'High', 'null'],
  },
  percentCompleted: {
    type: 'string',
    enum: ['Draft', 'InProgress', 'Completed'],
  },
  programType: {
    type: 'string',
    enum: [
      'Platform Based Implementation - SAP',
      'Platform Based Implementation - Workday',
      'Platform Based Implementation - Oracle',
      'Platform Based Implementation - Salesforce',
      'Platform Based Implementation - Microsoft',
      'Platform Based Implementation - Adobe',
      'Platform Based Implementation - Others',
      'Merger & Acquisition',
      'Managed Services Setup',
      'Business Transformation',
      'Talent Transformation',
      'ERP Implementation',
      'Cloud Migration',
      'ESG Transformation',
      'Other',
    ],
  },
  'fileType': {
    type: 'string',
    enum: ['CHANGEIMPACT','LANGUAGE', 'STAKEHOLDER', 'COMMUNICATION', 'BUSINESSPROCESSHIERARCHY','ORGANIZATION','USER','LOCATION','CLIENTCONSENT','TGPS'],
  },
  'bulkupload-success': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      data: {
        type: 'object',  
        properties:{
          totalRecordToBeInserted: {
            type: 'number',
            example: 2,
          },
          totalRecordInserted: {
            type: 'number',
            example: 1,
          },
          totalFailedInserted: {
            type: 'number',
            example: 1,
          },
          errorFileName: {
            type: 'string',
            example: 'error-file-name.csv',
            nullable: true
          },
        },
        required: ['totalRecordToBeInserted', 'totalRecordInserted', 'totalFailedInserted', 'errorFileName'],
      },      
    },    
    required: ['success', 'data'],
  },
  'bulkupload-success2': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      data: {
        type: 'object',  
        properties:{
          totalRecordToBeInserted: {
            type: 'number',
            example: 2,
          },
          totalRecordInserted: {
            type: 'number',
            example: 1,
          },
          totalFailedInserted: {
            type: 'number',
            example: 1,
          },
          totalRecordToBeDeactivated: {
            type: 'number',
            example: 2,
          },
          totalRecordDeactivated: {
            type: 'number',
            example: 1,
          },
          totalRecordFailedToDeactivate: {
            type: 'number',
            example: 1,
          },
          errorFileName: {
            type: 'string',
            example: 'error-file-name.csv',
            nullable: true
          },
        },
        required: ['totalRecordToBeInserted', 'totalRecordInserted', 'totalFailedInserted', 'totalRecordToBeDeactivated', 'totalRecordDeactivated', 'totalRecordFailedToDeactivate', 'errorFileName'],
      },      
    },    
    required: ['success', 'data'],
  },
}

module.exports = schemas
