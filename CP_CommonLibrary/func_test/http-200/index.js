const { middleware, getBearerToken } = require('../../index')
const sequelize = require('../db')

const handler = async function (ctx, req) {
  await sequelize.query('select * from sys.tables')
  try {
    const t = await getBearerToken()
    ctx.res = {
      status: 200,
      body: {
        ...t,
      },
    }
  } catch (error) {
    ctx.res = {
      status: 200,
      body: {
        test: true,
      },
    }
  }
}

module.exports = middleware([], handler, [])
