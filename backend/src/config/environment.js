// Русский: Унифицированная конфигурация окружения для масштабируемого backend
// Поддержка production-ready features: sharding, caching, circuit breakers, rate limiting

export const config = {
  // Application
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  DOMAIN: process.env.DOMAIN || 'localhost:3000',
  ACTIVITYPUB_ENABLED: process.env.ACTIVITYPUB_ENABLED !== 'false',

  // Database connections
  database: {
    postgres: {
      host: process.env.POSTGRES_HOST || process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || process.env.DB_PORT || '5432', 10),
      database: process.env.POSTGRES_DB || process.env.DB_NAME || 'ussrx_db',
      user: process.env.POSTGRES_USER || process.env.DB_USER || 'ussrx_admin',
      password: process.env.POSTGRES_PASSWORD || process.env.DB_PASSWORD || 'ussrx_secure_pass_2025',
      poolSize: parseInt(process.env.DB_MAX_CONNECTIONS || '20', 10),
      poolMin: parseInt(process.env.POOL_MIN || '5', 10),
      idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10),
      connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || '10000', 10),
    },
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_DB || '0', 10),
      url: process.env.REDIS_URL || undefined,
      clusterEnabled: process.env.REDIS_CLUSTER_ENABLED === 'true',
    },
    mongodb: {
      host: process.env.MONGO_HOST || 'localhost',
      port: parseInt(process.env.MONGO_PORT || '27017', 10),
      user: process.env.MONGO_USER || 'ussrx_admin',
      password: process.env.MONGO_PASSWORD || 'ussrx_mongo_pass_2025',
      database: process.env.MONGO_DB || 'ussrx_logs',
      uri: process.env.MONGO_URI || `mongodb://${process.env.MONGO_USER || 'ussrx_admin'}:${process.env.MONGO_PASSWORD || 'ussrx_mongo_pass_2025'}@${process.env.MONGO_HOST || 'localhost'}:${process.env.MONGO_PORT || '27017'}/${process.env.MONGO_DB || 'ussrx_logs'}?authSource=admin`,
    },
    elasticsearch: {
      node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
      username: process.env.ELASTICSEARCH_USERNAME || undefined,
      password: process.env.ELASTICSEARCH_PASSWORD || undefined,
    },
  },
  
  // Storage - MinIO (S3-compatible)
  storage: {
    type: process.env.STORAGE_TYPE || 'minio',
    minio: {
      endpoint: process.env.MINIO_ENDPOINT || 'localhost',
      port: parseInt(process.env.MINIO_PORT || '9000', 10),
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY || 'ussrx_minio',
      secretKey: process.env.MINIO_SECRET_KEY || 'ussrx_minio_pass_2025',
      bucket: process.env.MINIO_BUCKET || 'ussrx-media',
    },
  },
  
  // Queues - Bull (замена Sidekiq из Mastodon)
  queues: {
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      password: process.env.REDIS_PASSWORD || undefined,
    },
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: {
        age: 3600, // 1 час
        count: 1000,
      },
    },
  },
  
  // Voice/Video - LiveKit (Discord паттерн)
  livekit: {
    url: process.env.LIVEKIT_URL || 'ws://localhost:7880',
    apiKey: process.env.LIVEKIT_API_KEY || '',
    apiSecret: process.env.LIVEKIT_API_SECRET || '',
    enabled: process.env.LIVEKIT_ENABLED === 'true',
  },

  // Sharding configuration
  sharding: {
    count: parseInt(process.env.SHARD_COUNT || '4', 10),
    phase: process.env.SHARD_PHASE || 'initial', // initial | growth | scale
  },

  // OAuth2 Providers
  oauth: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID || '',
      clientSecret: process.env.DISCORD_CLIENT_SECRET || '',
      redirectUri: process.env.DISCORD_REDIRECT_URI || 'http://localhost:3000/api/oauth/discord/callback',
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/oauth/google/callback',
    },
  },

  // OpenAI Configuration
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    moderationEnabled: process.env.AI_MODERATION_ENABLED === 'true',
    analysisEnabled: process.env.AI_ANALYSIS_ENABLED === 'true',
  },

  // Stripe Configuration
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },

  // Caching configuration
  cache: {
    local: {
      size: parseInt(process.env.LOCAL_CACHE_SIZE || '100', 10), // MB
      ttl: parseInt(process.env.LOCAL_CACHE_TTL || '300', 10), // seconds
    },
    redis: {
      ttl: parseInt(process.env.REDIS_CACHE_TTL || '900', 10), // seconds
    },
    ttls: {
      user: parseInt(process.env.CACHE_TTL_USER || '900', 10),
      post: parseInt(process.env.CACHE_TTL_POST || '300', 10),
      feed: parseInt(process.env.CACHE_TTL_FEED || '60', 10),
      trending: parseInt(process.env.CACHE_TTL_TRENDING || '300', 10),
      community: parseInt(process.env.CACHE_TTL_COMMUNITY || '600', 10),
    },
  },

  // Circuit breaker configuration
  circuitBreaker: {
    failureThreshold: parseInt(process.env.CB_FAILURE_THRESHOLD || '5', 10),
    successThreshold: parseInt(process.env.CB_SUCCESS_THRESHOLD || '2', 10),
    timeout: parseInt(process.env.CB_TIMEOUT || '60000', 10), // milliseconds
    timeouts: {
      postgres: parseInt(process.env.CB_POSTGRES_TIMEOUT || '30000', 10),
      redis: parseInt(process.env.CB_REDIS_TIMEOUT || '15000', 10),
      mongodb: parseInt(process.env.CB_MONGODB_TIMEOUT || '30000', 10),
      minio: parseInt(process.env.CB_MINIO_TIMEOUT || '30000', 10),
    },
  },

  // Rate limiting configuration
  rateLimit: {
    window: parseInt(process.env.RATE_LIMIT_WINDOW || '3600', 10), // seconds
    free: {
      posts: parseInt(process.env.RATE_LIMIT_FREE_POSTS || '10', 10),
      comments: parseInt(process.env.RATE_LIMIT_FREE_COMMENTS || '50', 10),
      messages: parseInt(process.env.RATE_LIMIT_FREE_MESSAGES || '100', 10),
      likes: parseInt(process.env.RATE_LIMIT_FREE_LIKES || '200', 10),
      reads: parseInt(process.env.RATE_LIMIT_FREE_READS || '1000', 10),
    },
    premium: {
      posts: parseInt(process.env.RATE_LIMIT_PREMIUM_POSTS || '100', 10),
      comments: parseInt(process.env.RATE_LIMIT_PREMIUM_COMMENTS || '500', 10),
      messages: parseInt(process.env.RATE_LIMIT_PREMIUM_MESSAGES || '1000', 10),
      likes: parseInt(process.env.RATE_LIMIT_PREMIUM_LIKES || '2000', 10),
      reads: parseInt(process.env.RATE_LIMIT_PREMIUM_READS || '10000', 10),
    },
    enterprise: {
      posts: parseInt(process.env.RATE_LIMIT_ENTERPRISE_POSTS || '1000', 10),
      comments: parseInt(process.env.RATE_LIMIT_ENTERPRISE_COMMENTS || '5000', 10),
      messages: parseInt(process.env.RATE_LIMIT_ENTERPRISE_MESSAGES || '10000', 10),
      likes: parseInt(process.env.RATE_LIMIT_ENTERPRISE_LIKES || '20000', 10),
      reads: parseInt(process.env.RATE_LIMIT_ENTERPRISE_READS || '100000', 10),
    },
  },

  // Security
  security: {
    jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_not_for_production',
    jwtAccessExpiry: parseInt(process.env.JWT_ACCESS_EXPIRY || '3600', 10), // seconds
    jwtRefreshExpiry: parseInt(process.env.JWT_REFRESH_EXPIRY || '604800', 10), // seconds
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
    corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(','),
    corsCredentials: process.env.CORS_CREDENTIALS === 'true',
  },

  // Monitoring
  monitoring: {
    prometheusPort: parseInt(process.env.PROMETHEUS_PORT || '9090', 10),
    metricsEnabled: process.env.METRICS_ENABLED !== 'false',
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    filePath: process.env.LOG_FILE_PATH || './logs/backend.log',
    maxSize: process.env.LOG_MAX_SIZE || '10m',
    maxFiles: parseInt(process.env.LOG_MAX_FILES || '7', 10),
  },

  // WebSocket
  websocket: {
    maxConnections: parseInt(process.env.WS_MAX_CONNECTIONS || '50000', 10),
    pingInterval: parseInt(process.env.WS_PING_INTERVAL || '30000', 10),
    pingTimeout: parseInt(process.env.WS_PING_TIMEOUT || '5000', 10),
    maxBufferSize: parseInt(process.env.WS_MAX_BUFFER_SIZE || '1048576', 10), // 1MB
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  },

  // Performance
  performance: {
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
    apiTimeout: parseInt(process.env.API_TIMEOUT || '10000', 10),
    compressionLevel: parseInt(process.env.COMPRESSION_LEVEL || '6', 10),
    compressionThreshold: parseInt(process.env.COMPRESSION_THRESHOLD || '1024', 10),
  },

  // Feature flags
  features: {
    metrics: process.env.ENABLE_METRICS !== 'false',
    circuitBreakers: process.env.ENABLE_CIRCUIT_BREAKERS !== 'false',
    rateLimiting: process.env.ENABLE_RATE_LIMITING !== 'false',
    caching: process.env.ENABLE_CACHING !== 'false',
    sharding: process.env.ENABLE_SHARDING !== 'false',
  },

  // Alerting
  alerting: {
    email: process.env.ALERT_EMAIL || 'alerts@ussrx.com',
    pagerdutyKey: process.env.PAGERDUTY_KEY || undefined,
    slackWebhook: process.env.SLACK_WEBHOOK || undefined,
  },
};

export default config;

