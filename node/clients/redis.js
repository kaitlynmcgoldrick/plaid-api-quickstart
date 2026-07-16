'use strict';
const { createClient } = require('redis');

// In production, REDIS_URL should point to a secured Redis instance
// with TLS and authentication enabled (e.g. rediss://:<password>@host:6380),
// as session data contains sensitive Plaid access tokens.
const client = createClient({
    socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
    },
});

const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
const SESSION_REFRESH_THRESHOLD = 15 * 24 * 60 * 60; // refresh if < 15 days remain

client.on('connect', () => console.log('Connected to Redis'));
client.on('error', (err) => console.error('Redis error:', err));

// redis v4+ requires an explicit connect() call before the client can be used.
const connectPromise = client.connect();

module.exports = {
    /**
     * Get the application's connected Redis client instance.
     *
     * @returns {Object} - a connected node_redis client instance.
     */
    getClient: () => client,
    connectPromise,
    SESSION_TTL_SECONDS,
    SESSION_REFRESH_THRESHOLD,
    // Convenience pass-throughs used by index.js
    get: (...args) => client.get(...args),
    set: (...args) => client.set(...args),
    expire: (...args) => client.expire(...args),
    ttl: (...args) => client.ttl(...args),
    del: (...args) => client.del(...args),
};

