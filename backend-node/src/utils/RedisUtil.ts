import config from '../configs/config';
import { convertBigIntToString } from './BigIntUtil';
import Redis from 'ioredis'

console.log(`**REDIS: ${config.redis.host}`)

const userCache =  new Redis(Number(config.redis.port), config.redis.host);

const getProfileKey = (userID, customerDB) => {
  return `{${customerDB}}_{${userID}}_{userprofile}`;
}

// connect To Redis server
async function connectToCacheServer() {

  userCache.on('error', (err) => {
    console.error(`User cache client error:`, err);
  });

  userCache.on('connect', () => {
    console.log(`User cache client connected`);
  });

  userCache.on('reconnecting', () => {
    console.log(`User cache client reconnecting`);
  });

  userCache.on('end', () => {
    console.log(`User cache client disconnected`);
  });

  userCache.on('ready', () => {
    console.log(`User cache client ready to use`);
  });
}

connectToCacheServer();

function getSecondsUntilExpiration(expirationTime) {
    const currentTime = new Date().getTime();
  
    const expiresDate = new Date(expirationTime).getTime();
  
    const differenceInMilliseconds = expiresDate - currentTime;
  
    const differenceInSeconds = Math.floor(differenceInMilliseconds / 1000);
  
    return differenceInSeconds;
}  
async function setRedisCache(userID, customerDB, objectValue) {
	try {
	  const redisKey = getProfileKey(userID, customerDB);
	  const expiresSeconds = getSecondsUntilExpiration(86400);
	  let objConverted = convertBigIntToString(objectValue);
	  await userCache.set(redisKey, JSON.stringify(objConverted), 'EX', 86400);

	  console.log(`Data saved to Redis with key: ${redisKey}`);
	} catch (err) {
	  console.error('Error executing query or saving to Redis:', err);
	}
}
  
  async function getRedisCache(userID, customerDB) {
    
    const redisKey = getProfileKey(userID, customerDB);
    try {
      const cachedData = await userCache.get(redisKey);
      if (cachedData) {
        console.log('Get cache:', redisKey);
        //return JSON.parse(convertStringToBigInt(cachedData));
		return JSON.parse(cachedData);
      }
      return null;
    } catch (err) {
      console.error('Error accessing Redis:', err);
      return null;
    }
  }

  async function deleteRedisCache(userID, customerDB) {
    const redisKey = getProfileKey(userID, customerDB);   
    await userCache.del(redisKey, (err, response) => {
        if (err) {
            console.error(`Error deleting cache for key ${redisKey}:`, err);
        } else if (response === 1) {
            console.log(`Successfully deleted cache for key ${redisKey}`);
        } else {
            console.log(`Key ${redisKey} does not exist in the cache`);
        }
    });
  }

  async function deleteKeysRedisCache(keys, customerDB) {
    
    const redisKeys = `*${keys}:${customerDB}*`  
    console.log('xxxx',redisKeys)
    var stream = userCache.scanStream({ match: redisKeys,count: 100 });
    var pipeline = userCache.pipeline()
    var localKeys = [];
    stream.on('data', function (resultKeys) {
      console.log("Data Received", resultKeys.length);
      for (var i = 0; i < resultKeys.length; i++) {
        localKeys.push(resultKeys[i]);
        pipeline.del(resultKeys[i]);
        if(localKeys.length > 100){
          pipeline.exec(()=>{console.log("one batch delete complete")});
          localKeys=[];
          pipeline = userCache.pipeline();
        }
      }
      
    });
    stream.on('end', function(){
      pipeline.exec(()=>{console.log("final batch delete complete")});
    });
    stream.on('error', function(err){
      console.log("error", err)
    })
  }

export {
  setRedisCache,
  getRedisCache,
  deleteRedisCache,
  deleteKeysRedisCache
};
