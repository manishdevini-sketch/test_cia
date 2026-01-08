const description = {
  'desc' : 'Missing required or malformed input, returns a string or an array of strings with the error(s)'
};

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
    description: description.desc,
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
  'unprocessable-content': {
    description: 'Unprocessable Content',
    content: {
      'application/json' :{
        schema: {
          $ref: '#/components/schemas/unprocessable-content'
        }
      }
    }
  },
  'file-not-found': {
    description: description.desc,
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/file-not-found',
        },
      },
    },
  },
  'unprocessable-entity': {
    description: description.desc,
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/unprocessable-entity',
        },
      },
    },
  }
};

module.exports = responses;
