# @cp/common

@cp/common provides reusable library that support azure functions http triggers

# libraries

- Winston <https://www.npmjs.com/package/winston>
- Middleware: <https://github.com/senacor/azure-function-middleware>
- Joi: <https://joi.dev/>

# Installation

Steps

- On the azure function project root directory create a filename .npmrc

- Copy the registry in the .npmrc file

```javascript
registry=https://pkgs.dev.azure.com/Ava-myRnD/240686_ChangePlatform/_packaging/CP_COMMON/npm/registry/
always-auth=true
```

- Open a command line and run the following command

```bash
 npx vsts-npm-auth -config .npmrc
```

Note: It will open a pop up where you need to authenticate using AD

- Install the library using the the command

```bash
 npm install @cp/common
```

- Install Library dependencies

```bash
npm i joi

npm install @senacor/azure-function-middleware
```

# Env Variables

See the following environment variables needed for the middleware

```
{
  TOKEN_URL: process.env.AUTHENTICATION_TOKEN_URL,
  AUDIENCE_URL: process.env.AUTHENTICATION_AUDIENCE_URL,
  ISSUER_URL: process.env.AUTHENTICATION_ISSUER_URL,
  APP_INSIGHT_CONNECT_STRING: process.env.APP_INSIGHT_CONNECT_STRING,
}
```

## Error Library

Provide error library that include custom error

### Usage CustomError class

`Parameter`

- `@param1` = message string: required
- `@param2` = status number: required
- `@param3` = body object: required

```javascript
const { CustomError, middleware } = require('@cp/common');

const handler = (ctx, req) => {
  try {
    ctx.res = {
      status: 200,
      body: 'sample message',
    };
  } catch (err) {
    // CustomError(@param1, @param2, @param3);

    throw new CustomError(err, 200, {
      status: 200,
      body: {
        message: 'sample message',
      },
    });
  }
};
```

### Usage ForbiddenError class

`Parameter`

- `@param1` = message string: required

```javascript
const { ForbiddenError, middleware } = require('@cp/common');

const handler = (ctx, req) => {
  try {
    ctx.res = {
      status: 200,
      body: 'sample message',
    };
  } catch (err) {
    // ForbiddenError(@param1);
    throw new ForbiddenError(err);
  }
};

module.export = middleware([], handler, []);
```

### Usage InternalError class

`Parameter`

- `@param1` = message string: required

```javascript
const { InternalError, middleware } = require('@cp/common');

const handler = (ctx, req) => {
  try {
    ctx.res = {
      status: 200,
      body: 'sample message',
    };
  } catch (err) {
    // InternalError(@param1);
    throw new InternalError(err);
  }
};

module.export = middleware([], handler, []);
```

### Usage BadRequestError class

`Parameter`

- `@param1` = message string: required

```javascript
const { BadRequestError, middleware } = require('@cp/common');

const handler = (ctx, req) => {
  try {
    ctx.res = {
      status: 200,
      body: 'sample message',
    };
  } catch (err) {
    // BadRequestError(@param1);
    throw new BadRequestError(err);
  }
};

module.export = middleware([], handler, []);
```

## Middleware Library

Provide custom middleware that support azure function http trigger

### Usage middleware function

`Parameter`

- `@param1` = Array of azure function to run before handler execute: optional
- `@param2` = Azure function handler: required
- `@param3` = Array of azure function to run after handler execute: optional
- `@param4` = Sequelize object to connect to database: required
- `@param5` = Redis object to cache user info: optional

```javascript
const { middleware } = require('@cp/common');

const handler = (ctx, req) => {
  ctx.res = {
    status: 200,
    body: 'sample message',
  };
};

// middleware(@param1, @param2, @param3, @param4, @param5)

module.export = middleware([], handler, [], sequelize, redis);
```

### Sample with Joi validation

```javascript
const { middleware } = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const Joi = require('joi');

const handler = async (ctx, req) => {
  ctx.res = {
    status: 200,
    body: 'hello',
  };
};

const schema = Joi.object().keys({
  name: Joi.string().min(3).max(30).required(),
});

module.exports = middleware(
  [
    requestValidation(schema, {
      extractValidationContentFromRequest: (req, context) => req.query,
      transformErrorMessage: (message) => ({
        type: 'Invalid  request object',
      }),
    }),
  ],
  handler,
  [],
  sequelize,
  redis
);
```

## Authentication Library

Provide build in token validation for CP project

### Usage

- By default authentication is already part of the middleware.
- it will append email and roles to the context where you can grab and use to call to user repo to get additional user information. (Please see sample below)

```javascript
const { middleware } = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');

const handler = async (ctx, req) => {
  // Sample appended cxt.email
  const email = ctx.email;

  ctx.res = {
    status: 200,
    body: 'hello',
  };
};

module.exports = middleware([], handler, [], sequelize, redis);
```

### Returns

- If the authentication failed the list of error will be thrown automatically
  - ForbiddenError
  - CustomError

### Route Guard

The routeGuard middleware protects an endpoint from unauthorized access. An array of user roles can be supplied to the routeGuard to allow users with certain roles to access the endpoint. See example below:

```javascript
const { middleware, routeGuard } = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');

const handler = async (ctx, req) => {
  // Sample appended cxt.email
  const email = ctx.email;

  ctx.res = {
    status: 200,
    body: 'hello',
  };
};

module.exports = middleware(
  [
    // Allow developer and enterprise admin to access this endpoint; Other roles will be rejected.
    routeGuard([API_ROLES.Developer, API_ROLES.EnterpriseAdmin]),
    requestValidation(updateCommunicationSchema, {
      transformErrorMessage: (message) => {
        if (message.includes('must be')) throw new InvalidParamError(message);
        else throw new BadRequestError(message);
      },
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
```

### Read Guard

The readGuard middleware serves to safeguard an endpoint from unauthorized access when roles are Program_Viewer_Access, Program_Editor_Access,Project_Editor_Access, and Project_Viewer_Access. It verifies whether the user has read access to a particular program or project.

The readGuard middleware should be invoked after schema validation. This ensures that program and project IDs, as well as the level, are properly verified without encountering any issues.

```javascript
module.exports = middleware(
  [
    routeGuard([API_ROLES.ProgramViewer, API_ROLES.ProjectViewer]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.body,
      // ...other code
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.body.id], // The program or project ids to validate
      getLevel: (ctx, req) => req.body.level, // "PROGRAM" or "PROJECT"
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
```

### Write Guard

Same as the readGuard but for verifying write access to a particular program or project.

```javascript
module.exports = middleware(
  [
    routeGuard([API_ROLES.ProgramViewer, API_ROLES.ProjectViewer]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.body,
      // ...other code
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.body.id], // The program or project ids to validate
      getLevel: (ctx, req) => req.body.level, // "PROGRAM" or "PROJECT"
    }),
  ],
  handler,
  [],
  sequelize,
  redis
);
```

### Client Record Guard

This middleware should be used anytime an endpoint is accessing data that is linked to a specific client record. Many endpoints are attempting to access a record that (at least indirectly) relates to a Client record. We need to validate that the user has access to the client record. This middleware validates that the user has access to the Client linked to the particular resource being accessed.

To implement is middleware, you must providate an argument to `clientRecordGuard` that specifies an async function which will retrieve the client ID based on what will be passed to the handler function.

For example, in the simplest case, if my request is guaranteed to have a clientUId in the payload, I could specify the middleware in the following way (**note**: I am placing this middleware _after_ having validated the request):

```javascript
module.exports = middleware(
  [
    // ... other guard middleware
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.body,
      // ...other code
    }),
    clientRecordGuard(async (ctx, req) =>
      Promise.resolve(req.params.clientUId)
    ),
  ],
  handler,
  [],
  sequelize,
  redis
);
```

In most cases, we will have an ID of some other record in our request's body or query parameters (e.g. an ID for a program record or a project record). In those cases, the argument passed to the function will need to retrieve the client ID by way of that database record. For example:

```javascript
module.exports = middleware(
  [
    // ... other guard middleware
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.body,
      // ...other code
    }),
    clientRecordGuard(async (ctx, req) => {
      const programUId = req.params.programUId;
      // use programUId in a query that returns the ClientUId from the database for that program
      const program = await Program.findByPk(programUId);
      return program.ClientUId;
    }),
  ],
  handler,
  [],
  sequelize,
  redis
);
```

Finding a client ID based on the project or program ID is so common that we provide some utility functions for retrieving the client ID (`retrieveClientUIdFromProgramUId` and `retrieveClientUIdFromProjectUId`). All you need to do is specify how to pull out the program or project ID from the request. If my request has a query parameter for `programUId`, I can implement the middleware with the following:

```javascript
const { retrieveClientUIdFromProgramUId } = require('@cp/common');
// ... rest of file
module.exports = middleware(
  [
    // ... other guard middleware
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.body,
      // ...other code
    }),
    clientRecordGuard(async (ctx, req) => {
      const programUId = req.params.programUId;
      return retrieveClientUIdFromProgramUId(sequelize, programUId);
    }),
  ],
  handler,
  [],
  sequelize,
  redis
);
```

## Call Stored Procedure

Some stored procedures support an optional parameter (named `@restrictedUserUid`) to limit the results returned based on the particular program or project records to which they have been granted access. The exported function `callStoredProcedure` provides a mechanism for calling that stored procedure without needing to worry about whether to pass in the optional parameter or not.

**Please note**: this function is meant to be called by controller functions that can pass a context with the `userInfoUId` and `roles` attributes in the context.

To call a stored procedure named `usp_getmyrecords` that has parameters `@MyParam` and `@MySecondParam` using this function, you would specify the following:

```javascript
callStoredProcedure(ctx, sequelize, 'usp_getmyrecords', {
  MyParam: 'foo',
  MySecondParam: 'bar',
});
```

The above will execute the following query in the database: `EXEC [dbo].[usp_getmyrecords] @MyParam='foo', @MySecondParam='bar';`

### Adding/Removing Stored Procedures Supporting `@restrictedUserUId` Parameter
This library maintains a list of stored procedures that will support the optional parameter, `@restrictedUserUId`, at the file path `src/db-utils/constants.js`. If a stored procedure supports that parameter, it should be added to that list of stored procedures.

## Redis Class

The Redis class follows the singleton pattern to instantiate and export a Redis client. It simplifies Redis client management by assuming the required credentials are configured in environment variables. In case of errors, it gracefully attempts to reconnect to the Redis server up to 5 times, ensuring uninterrupted functionality. Any encountered errors are logged gracefully, allowing the application to continue operating without crashing.

### Example of Usage

```javascript
const { Redis } = require('@cp/common');

const redis = new Redis({
  REDIS_HOST: 'localhost',
  REDIS_PASSWORD: 'password',
  REDIS_PORT: 6379,
  REDIS_TLS: false, // default to false
  REDIS_TTL: 3600 // default to 3600
})
// Set a key and value pair.
await redis.set(key, value);

// Get a value by key.
await redis.get(key)

// Get a value by key with commandOptions.
await redis.get(key, { returnBuffers: true })

// Delete a value by key.
await redis.del(key);
```

**Note**: In many instances, you should not `await` the result of `set` or `del`. It is designed for you to "fire and forget" the function. If the function fails to set or delete the value successfully, an error will be logged to the console without interrupting execution.

## Init DB Client

The common library exports a function to initialize a client instance to connect to the database. We use the library `sequelize` for the client library. The `initDbClient` function will create an instance of the `Sequelize` class. This instance will have additional instrumentation to enable detailed logging in app insights. A sample of how the client instance could be configured in a consuming function app is as follows

```js
const config = require('../config'); // some sort of config file referencing env variables
const { initDbClient } = require('@cp/common'); // the exported function

let sequelize;
const initDb = async () => {
  console.info('Connecting to RNDB...');
  sequelize = initDbClient(
    config.DB_NAME,
    config.DB_USERNAME,
    config.DB_PASSWORD,
    config.DB_SERVER,
    config.DB_PORT
  ); // note that this is a synchronous call
};

if (!sequelize) {
  initDb();
  try {
    sequelize.authenticate();
  } catch (error) {
    console.error('Database Connection Failed! Bad Config: ', error);
  } finally {
    console.info('Connected to SQLServer...');
  }
}

module.exports = sequelize;
```

## Developer Section

In order to test the module you created from the common library you can use the func_test folder and import the specific module and do some manual testing.

```javascript
const { middleware, BadRequestError } = require('../../index');

# See sample from test http method:

module.exports = middleware(
  [],
  (ctx, req) => {
    throw new BadRequestError();
  },
  [],
  sequelize,
  redis
);
```

After you import you middleware from the test http func app you can run the command below.

```
 npm run dev
```


# Logger and Application Insights Tracking

**Application Insights** is an Azure-based monitoring service that helps track the availability, performance, and usage of your applications in real-time. This service collects telemetry data such as:

- **Events**: User or system actions that trigger specific behaviors within the application.
- **Exceptions**: Errors or failures occurring during application execution, including unhandled exceptions.
- **Traces**: Logs for tracking specific operations, processes, or issues within the application.
- **Status**: Health status of the services (e.g., successful executions, failures, downtime).

**Sample Usage**

```javascript
  exports.trackTrace = (message, severity, properties) => {
    appInsights.defaultClient.trackTrace({
      message: `${message} - ${properties.req.url}`,
      severity,
      properties,
    });
  };

```

```javascript
  exports.trackTrace = (message, severity, properties) => {
    appInsights.defaultClient.trackTrace({
      message: `${message} - ${properties.req.url}`,
      severity,
      properties,
    });
  };
```

```javascript
  exports.trackException = (error, properties) => {
    appInsights.defaultClient.trackException({
      exception: error,
      message: error.message,
      severity: appInsights.Contracts.SeverityLevel.Error,
      properties,
    });
  };
```

```javascript
  exports.trackDependency = (dependency, properties) => {
    appInsights.defaultClient.trackDependency(dependency);
  };
```

```javascript
  exports.trackEvent = (name, properties) => {
    appInsights.defaultClient.trackEvent({
      name,
      properties,
    });
  };
```

## Services Tracked

### 1. Data Warehouse (DWH) Services

Tracking DWH services is essential for ensuring data integrity and performance. The telemetry captured for DWH services includes:

- **Events**: Captures important data operations such as data imports, exports, transformations, and queries.
- **Exceptions**: Tracks failures related to database connections, data processing, or queries.
- **Traces**: Logs detailed steps in long-running data processes like ETL jobs.
- **Status**: Monitors the overall health of DWH services, including performance metrics, uptime, and any service disruptions.

#### Example Telemetry for DWH Services:
- An **event** is logged when a DWH data pipeline successfully completes an ETL process.
- An **exception** is recorded when a database query fails.
- A **trace** is generated to monitor the progress of long-running queries or batch jobs.
- **Status**: Monitors service health, tracking performance and uptime.

### 2. Middleware API Services

Middleware APIs connect different systems, and tracking these services helps to analyze API performance, usage, and error rates. Telemetry for Middleware API services includes:

- **Events**: Tracks API calls, user interactions, or system integrations.
- **Exceptions**: Monitors unhandled exceptions, failed requests, and issues like timeouts or authentication errors.
- **Traces**: Tracks the flow of requests between services, including request headers, payloads, and processing time.
- **Status**: Monitors API health, including response times, success rates, and error rates.

#### Example Telemetry for Middleware API Services:
- An **event** is logged each time a user calls an API endpoint, including details such as request duration.
- An **exception** is triggered if the API returns errors (e.g., HTTP 400-499 or 500-599).
- **Traces** log detailed information about API request timestamp, processing, including processing time, request/response and any intermediate results.
- **Status** monitoring includes tracking the success rate of requests and API uptime.

## Configuration: APP_INSIGHT_CONNECT_STRING

To configure Application Insights, use the environment variable `APP_INSIGHT_CONNECT_STRING`. This variable contains the connection string required to send telemetry data to Azure.

### Steps to Configure:
1. Set the environment variable `APP_INSIGHT_CONNECT_STRING` in your application's environment (e.g., local setting, production server).
2. Ensure that the connection string includes the Instrumentation Key and any other required parameters for Application Insights.

#### Example Configuration (Development Environment):
APP_INSIGHT_CONNECT_STRING="InstrumentationKey=<your_instrumentation_key>"




# Authors and acknowledgment

- Errold Licay @accenture
- Naresh Jain, Khushbu @accenture