// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Production Logger (Winston + Elasticsearch)           ║
// ║              Structured logging с daily rotation                            ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { config } from '../config/environment.js';

// Elasticsearch transport (optional, only in production)
let ElasticsearchTransport;
try {
  const { ElasticsearchTransport: ES } = require('winston-elasticsearch');
  ElasticsearchTransport = ES;
} catch (error) {
  console.warn('[LOGGER] Elasticsearch transport not available');
}

const esTransportOpts = config.database.elasticsearch?.node ? {
  level: 'info',
  clientOpts: {
    node: config.database.elasticsearch.node,
    auth: config.database.elasticsearch.username ? {
      username: config.database.elasticsearch.username,
      password: config.database.elasticsearch.password
    } : undefined
  },
  index: 'ussrx-logs',
  indexPrefix: 'ussrx-logs',
  indexSuffixPattern: 'YYYY.MM.DD',
  transformer: (logData) => {
    return {
      '@timestamp': new Date().toISOString(),
      severity: logData.level,
      message: logData.message,
      fields: logData.meta,
      service: 'ussrx-backend',
      environment: config.NODE_ENV,
      host: process.env.HOSTNAME || 'unknown'
    };
  }
} : null;

const transports = [
  // Console (development)
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }),

  // Daily rotate file (production)
  new DailyRotateFile({
    filename: 'logs/ussrx-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    maxSize: '100m',
    maxFiles: '30d',
    zippedArchive: true,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    )
  }),

  // Error file
  new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
    maxsize: 10485760, // 10MB
    maxFiles: 5,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    )
  })
];

// Add Elasticsearch transport if configured
if (ElasticsearchTransport && esTransportOpts && config.NODE_ENV === 'production') {
  transports.push(new ElasticsearchTransport(esTransportOpts));
}

const logger = winston.createLogger({
  level: config.logging?.level || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: {
    service: 'ussrx-backend',
    environment: config.NODE_ENV
  },
  transports,
  exitOnError: false
});

/**
 * Structured logging helpers
 */
export const log = {
  info: (message, meta = {}) => logger.info(message, meta),
  
  warn: (message, meta = {}) => logger.warn(message, meta),
  
  error: (message, error, meta = {}) => {
    logger.error(message, {
      ...meta,
      error: {
        message: error?.message,
        stack: error?.stack,
        name: error?.name
      }
    });
  },

  // HTTP request logging
  http: (req, res, duration) => {
    logger.info('HTTP Request', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      userId: req.user?.id,
      requestId: req.id
    });
  },

  // Database query logging
  dbQuery: (query, duration, params) => {
    if (duration > 100) { // Log slow queries
      logger.warn('Slow DB Query', {
        query: query.substring(0, 200),
        duration: `${duration}ms`,
        params: params?.length
      });
    }
  },

  // Security event logging
  security: (event, details) => {
    logger.warn('Security Event', {
      event,
      ...details,
      timestamp: new Date().toISOString()
    });
  },

  // Business event logging
  business: (event, details) => {
    logger.info('Business Event', {
      event,
      ...details,
      timestamp: new Date().toISOString()
    });
  }
};

export default logger;
