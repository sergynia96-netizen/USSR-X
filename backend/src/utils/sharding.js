// Русский: Database Sharding Utilities
// Поддержка sharding для масштабирования до 1B+ users

/**
 * Получить shard ID по user ID
 * @param {string} userId - User ID
 * @param {number} totalShards - Общее количество shards (4, 16, 64)
 * @returns {number} Shard ID (0-indexed)
 */
export function getUserShard(userId, totalShards = 4) {
  // Convert userId to number (assuming UUID or numeric ID)
  const hash = hashUserId(userId);
  return hash % totalShards;
}

/**
 * Alias для getUserShard (для совместимости)
 */
export function getShardForUser(userId, totalShards = 4) {
  return getUserShard(userId, totalShards);
}

/**
 * Hash function для user ID
 */
function hashUserId(userId) {
  // Simple hash function (можно заменить на более сложную)
  let hash = 0;
  const str = String(userId);
  
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return Math.abs(hash);
}

/**
 * Получить имя таблицы с учетом sharding
 * @param {string} baseTable - Base table name (e.g., 'posts')
 * @param {string} userId - User ID
 * @param {number} totalShards - Total shards
 * @returns {string} Sharded table name
 */
export function getShardedTable(baseTable, userId, totalShards = 4) {
  const shardId = getUserShard(userId, totalShards);
  return `${baseTable}_shard_${shardId}`;
}

/**
 * Получить имя партиции по дате
 * @param {string} baseTable - Base table name
 * @param {Date} date - Date for partition
 * @returns {string} Partitioned table name
 */
export function getDatePartition(baseTable, date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${baseTable}_${year}_${month}`;
}

/**
 * Получить имя таблицы с sharding + date partitioning
 * @param {string} baseTable - Base table name
 * @param {string} userId - User ID
 * @param {Date} date - Date
 * @param {number} totalShards - Total shards
 * @returns {string} Fully partitioned table name
 */
export function getFullyPartitionedTable(baseTable, userId, date, totalShards = 4) {
  const shardId = getUserShard(userId, totalShards);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${baseTable}_${year}_${month}_shard_${shardId}`;
}

/**
 * Sharding configuration
 */
export const SHARDING_CONFIG = {
  // Current phase
  phase: 'initial', // 'initial' (4 shards), 'growth' (16 shards), 'scale' (64 shards)
  
  // Shard counts per phase
  shards: {
    initial: 4,   // До 50K users
    growth: 16,   // 50K - 500K users
    scale: 64,    // 500K+ users
  },
  
  // Tables that use sharding
  shardedTables: ['users', 'posts', 'comments', 'messages', 'user_badges'],
  
  // Tables that use date partitioning
  partitionedTables: ['posts', 'comments', 'analytics_events'],
  
  // Hot data threshold (days)
  hotDataThreshold: 30,
  warmDataThreshold: 90,
};

/**
 * Get current shard count based on user count
 */
export function getCurrentShardCount(userCount) {
  if (userCount < 50000) return SHARDING_CONFIG.shards.initial;
  if (userCount < 500000) return SHARDING_CONFIG.shards.growth;
  return SHARDING_CONFIG.shards.scale;
}

/**
 * SQL helper для создания sharded queries
 */
export class ShardedQueryBuilder {
  constructor(totalShards = 4) {
    this.totalShards = totalShards;
  }

  /**
   * Generate INSERT query with sharding
   */
  insertIntoShard(baseTable, userId, columns, values) {
    const table = getShardedTable(baseTable, userId, this.totalShards);
    const columnNames = columns.join(', ');
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    return {
      text: `INSERT INTO ${table} (${columnNames}) VALUES (${placeholders}) RETURNING *`,
      values,
    };
  }

  /**
   * Generate SELECT query with sharding
   */
  selectFromShard(baseTable, userId, conditions = '', params = []) {
    const table = getShardedTable(baseTable, userId, this.totalShards);
    return {
      text: `SELECT * FROM ${table} ${conditions}`,
      values: params,
    };
  }

  /**
   * Generate UPDATE query with sharding
   */
  updateInShard(baseTable, userId, updates, conditions, params) {
    const table = getShardedTable(baseTable, userId, this.totalShards);
    return {
      text: `UPDATE ${table} SET ${updates} ${conditions}`,
      values: params,
    };
  }

  /**
   * Generate DELETE query with sharding
   */
  deleteFromShard(baseTable, userId, conditions, params) {
    const table = getShardedTable(baseTable, userId, this.totalShards);
    return {
      text: `DELETE FROM ${table} ${conditions}`,
      values: params,
    };
  }
}

// Русский: Global query builder instance
export const queryBuilder = new ShardedQueryBuilder(
  SHARDING_CONFIG.shards[SHARDING_CONFIG.phase]
);

