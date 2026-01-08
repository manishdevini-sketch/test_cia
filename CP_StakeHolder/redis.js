const { Redis } = require('@cp/common')

const {
    REDIS_TLS,
    REDIS_PASSWORD,
    REDIS_HOST,
    REDIS_PORT,
} = require('./config')

const redis = new Redis({
    REDIS_HOST,
    REDIS_PASSWORD,
    REDIS_PORT,
    REDIS_TLS,
    REDIS_TTL: 3600,
})

module.exports = {
    redis,
}
