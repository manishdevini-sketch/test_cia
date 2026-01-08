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
      message: {
        type: 'string',
        example: 'Unauthorized',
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
      message: {
        type: 'string',
        example: 'Forbidden',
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
      message: {
        type: 'string',
        example: 'Invalid request or parameter passed',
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
      message: {
        type: 'string',
        example: 'Requested data could not be found',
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
      message: {
        type: 'string',
        example: 'Server or database error!',
      },
    },
  },
  frequency: {
    type: 'string',
    enum: [
      'One-Time',
      'Daily',
      'Bi-weekly',
      'Weekly',
      'Monthly',
      'Quaterly',
      'Annually',
      'Other',
    ],
    nullable: true,
  },
  'internal-external': {
    type: 'string',
    enum: ['Internal', 'External', 'Both'],
    nullable: true,
  },
  status: {
    type: 'string',
    enum: [
      'Not Started',
      'In Progress',
      'Under Review',
      'Sent for Approval',
      'Completed',
      'Descoped',
    ],
  },
  channel: {
    type: 'string',
    enum: [
      'In-person Event',
      'Site Upload / Posting',
      'Virtual Event',
      'Email',
    ],
  },
  updatedfrequency: {
    type: 'string',
    enum: [
      'One-Time',
    ],
    nullable: true,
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
'unprocessable-entity': {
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
},

};

module.exports = schemas;
