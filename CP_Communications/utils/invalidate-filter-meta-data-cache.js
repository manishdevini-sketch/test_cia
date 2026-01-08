const { redis } = require('../redis')
const {
  filtermetadataV5RedisKey
} = require('./redis-key')
 
async function invalidateFilterMetadataCache(id) {
    if (id) {
      const redisPromises = [
        redis.del(filtermetadataV5RedisKey(id))
      ];
     
      Promise.all(redisPromises)
        .then(() => {
          console.log(`All filter-meta-data keys with id ${id} are deleted`);
        })
        .catch((error) => {
          console.error("Error deleting keys:", error);
        });
     
    }
    else {
      await redis.flushAll();
      console.log("All values are flushed");
     
    }
  }
 
 
 
  module.exports = {
    invalidateFilterMetadataCache,
  }