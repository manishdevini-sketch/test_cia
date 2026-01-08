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
            statusCode: {
                type: 'number',
                example: 401,
            },
            message: {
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
            error: {
                type: 'string',
                example: 'An error occurred.',
            },
        },
    },
    'unprocessable-content': {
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
    'est-no-of-employees': {
        type: 'string',
        enum: [
            'TBD',
            '[1-10]',
            '[11-50]',
            '[51-100]',
            '[101-500]',
            '[501-2000]',
            '[2001-5000]',
            '5001+',
        ],
    },
    'influence-level': {
        type: 'string',
        enum: ['Low', 'Medium', 'High'],
    },
    'change-impact-level': {
        type: 'string',
        enum: ['NoImpact', 'VeryLow', 'Low', 'Medium', 'High', 'VeryHigh'],
    },
    category: {
        type: 'string',
        enum: ['No Impact', 'Low', 'Medium', 'High'],
    },
    'involvement-level': {
        type: 'string',
        enum: ['TBD', 'Low', 'Medium', 'High'],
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
}

module.exports = schemas
