const appSettings = require('./appsettings.json')

function generate(components) {
  return {
    failOnErrors: true,
    definition: {
      info: {
        title: 'func-cmp-changeimpact',
        version: '1.0.0',
      },
      openapi: '3.0.0',
      servers: [
        {
          url: appSettings.Values.API_URL || 'http:localhost:7071',
          description: 'ENV',
        },
      ],
      security: [
        {
          BearerAuth: [],
        },
      ],
      components: { ...components },
    },
    apis: ['./**/*swagger.yml'],
  }
}
exports.generate = generate
