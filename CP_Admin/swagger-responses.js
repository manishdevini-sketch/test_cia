const responses = {
  success: {
    description: 'Returns an object',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/success-default',
        },
      },
    },
  },
  'bad-request': {
    description:
      'Missing required or malformed input, returns a string or an array of strings with the error(s)',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/bad-request',
        },
      },
    },
  },
  'not-found': {
    description: 'Could not find requested resource',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/not-found',
        },
      },
    },
  },
  unauthorized: {
    description:
      'Could not validate user (maybe wrong credentials or token is missing)',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/no-token',
        },
      },
    },
  },
  forbidden: {
    description: 'Failed to authenticate the supplied token',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/failed-token',
        },
      },
    },
  },
  'server-error': {
    description: 'Server error',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/server-error',
        },
      },
    },
  },
  'file-not-found': {
    description: 'Could not find file',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/file-not-found',
        },
      },
    },
  },
  'bulkupload-success': {
    description: 'Response contains success message\n',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/bulkupload-success',
        },
      },
    },
  },
  'bulkupload-success2': {
    description: 'Response contains success message\n',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/bulkupload-success2',
        },
      },
    },
  },
  'unprocess-entity': {
    description: 'incorrect data-type of parameter',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/unprocess-entity',
        },
      },
    },
  }
}

module.exports = responses
