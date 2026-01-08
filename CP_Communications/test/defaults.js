// set env vars for the tests
process.env.ALLOWED_ORIGINS = 'http://localhost:3000';

const context = {
  log: jest.fn(),
  res: {},
};
const req = {
  headers: {
    origin: 'http://localhost:3000',
  },
};

module.exports = {
  context,
  req,
};