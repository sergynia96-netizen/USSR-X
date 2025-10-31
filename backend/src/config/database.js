// Русский: Унифицированное подключение к базам данных
import pg from 'pg';
import { MongoClient } from 'mongodb';
import { config } from './environment.js';
import { initializeRedis, closeRedis } from '../services/redis.js';

const { Pool } = pg;

// PostgreSQL connection pool
export const pgPool = new Pool({
  host: config.database.postgres.host,
  port: config.database.postgres.port,
  database: config.database.postgres.database,
  user: config.database.postgres.user,
  password: config.database.postgres.password,
  max: config.database.postgres.poolSize,
  idleTimeoutMillis: config.database.postgres.idleTimeoutMillis,
  connectionTimeoutMillis: config.database.postgres.connectionTimeoutMillis,
});

// MongoDB client
const mongoUri = `mongodb://${config.database.mongodb.user}:${config.database.mongodb.password}@${config.database.mongodb.host}:${config.database.mongodb.port}/${config.database.mongodb.database}?authSource=admin`;
export const mongoClient = new MongoClient(mongoUri);

// Русский: Legacy Redis client export (for backward compatibility)
// Use services/redis.js for new code
// Note: redis is initialized in connectDatabases(), import directly when needed
import { redis } from '../services/redis.js';
export { redis as redisClient };

// Русский: Подключение ко всем базам данных
export async function connectDatabases() {
  try {
    // PostgreSQL - Test connection and release client immediately
    const pgClient = await pgPool.connect();
    await pgClient.query('SELECT NOW()');
    pgClient.release(); // ✅ Fixed: Release client back to pool
    console.log('✅ PostgreSQL connected');

    // Redis (unified service)
    await initializeRedis();
    console.log('✅ Redis initialized with unified service');

    // MongoDB
    await mongoClient.connect();
    console.log('✅ MongoDB connected');

    return true;
  } catch (error) {
    console.error('❌ Database connection error:', error);
    throw error;
  }
}

// Русский: Graceful shutdown
export async function disconnectDatabases() {
  try {
    await pgPool.end();
    await closeRedis();
    await mongoClient.close();
    console.log('✅ All databases disconnected');
  } catch (error) {
    console.error('❌ Database disconnect error:', error);
  }
}

