import Redis from 'ioredis'
import dotenv from 'dotenv'

dotenv.config()

let redis: Redis | null = null

try {
    redis = new Redis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        lazyConnect: true,
        enableOfflineQueue: false,
    })

    redis.on('connect', () => {
        console.log('✅ Redis connected!')
    })

    redis.on('error', () => {
        // silently ignore — Redis is optional
    })
} catch (e) {
    // Redis optional
}

// Stub: safe redis-like object when Redis is unavailable
const redisStub = {
    set: async (..._: any[]) => null,
    get: async (..._: any[]) => null,
    setex: async (..._: any[]) => null,
    del: async (..._: any[]) => null,
    sadd: async (..._: any[]) => null,
    srem: async (..._: any[]) => null,
    smembers: async (..._: any[]) => [],
}

export default new Proxy(redisStub, {
    get(target, prop) {
        if (redis && redis.status === 'ready') {
            return (redis as any)[prop]?.bind(redis) ?? (target as any)[prop]
        }
        return (target as any)[prop]
    }
})
