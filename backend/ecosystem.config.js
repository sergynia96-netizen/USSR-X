# USSR X - PM2 Ecosystem Configuration
# Production process manager configuration

module.exports = {
  apps: [{
    name: 'ussrx-backend',
    script: './src/index.js',
    instances: 'max', // Используем все доступные CPU ядра
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_file: './logs/pm2-combined.log',
    time: true,
    merge_logs: true,
    autorestart: true,
    max_restarts: 10,
    min_uptime: '10s',
    max_memory_restart: '1G',
    kill_timeout: 5000,
    listen_timeout: 10000,
    shutdown_with_message: true,
    wait_ready: true
  }]
};

