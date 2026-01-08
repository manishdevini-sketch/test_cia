// set env vars for the tests
process.env.ALLOWED_ORIGINS = "http://localhost:3000";

const context = {
  log: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    verbose: jest.fn(),
  },
  res: {},
  userInfoUId: 'my-user-id',
  roles: [],
};
const req = {
  headers: {
    origin: "http://localhost:3000",
  },
};

module.exports = {
  context,
  req,
};
