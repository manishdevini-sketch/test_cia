const { promises: fs } = require('fs');
const { generate } = require('./swagger-config');

const swaggerJsdoc = require('swagger-jsdoc');

const schemas = require('./swagger-schemas');
const responses = require('./swagger-responses');

const components = {
  securitySchemes: {
    BearerAuth: {
      type: 'http',
      scheme: 'bearer',
    },
  },
  schemas: {
    ...schemas,
  },
  responses: {
    ...responses,
  },
};

(async () => {
  const options = generate(components);
  const specs = swaggerJsdoc(options);
  await fs.writeFile('swagger-spec.json', JSON.stringify(specs, null, 2));
  console.log('swagger doc file generated...');
})();
