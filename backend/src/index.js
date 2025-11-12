// 💎 1. ЭТО ДОЛЖНЫ БЫТЬ ПЕРВЫЕ СТРОКИ ФАЙЛА - Загрузка .env ДО всех импортов
import dotenv from 'dotenv';
dotenv.config();

// USSR X Backend - Simplified Version with Fixed CORS and Database Integration
import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { connectDatabases, disconnectDatabases } from './config/database.js';
import { initMinIO } from './config/minioClient.js'; // 💎 Промпт 9.2
import { initElasticsearch } from './config/elasticClient.js'; // 💎 Промпт 10.1
import { userService } from './services/userService.js';
import { postService } from './services/postService.js';
import { notificationService } from './services/notificationService.js';
import { feedService } from './services/feedService.js';
import { subscriptionService } from './services/subscriptionService.js';
import { likeService } from './services/likeService.js';
import { commentService } from './services/commentService.js';
import { getMetrics, register } from './services/metrics.js';
import { metricsMiddleware } from './middleware/metrics.js';
import { authenticateJWT } from './middleware/auth.js';
import { generateTokens } from './services/auth.js';
import { cacheService } from './services/cacheService.js';
import { searchService } from './services/searchService.js';
import { config } from './config/environment.js';
import authRouter from './routes/auth.js';
import healthRouter from './routes/health.js';
import { initWebSocket } from './websocket/index.js';

const PORT = config.PORT || process.env.PORT || 3000;

const app = express();
const httpServer = createServer(app);

// 💎 Промпт 8.1: ИНИЦИАЛИЗАЦИЯ WEBSOCKET
const io = initWebSocket(httpServer);

// ⚠️ ВАЖНО: CORS должен быть ПЕРВЫМ middleware!
// 💎 CORS конфигурация для development и production
const allowedOrigins = [
    process.env.FRONTEND_URL, // 👈 'https://ussrx.com' (для production)
    'http://localhost:5173',  // 👈 Старый dev-порт из документации
    'http://localhost:5174',  // 👈 Предыдущий dev-порт
    'http://localhost:5176',  // 👈 Предыдущий dev-порт
    'http://localhost:5177',  // 👈 ‼️ НОВЫЙ dev-порт (Vite перезапустился)
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://127.0.0.1:5176',
    'http://127.0.0.1:5177',  // 👈 ‼️ НОВЫЙ dev-порт (127.0.0.1 на всякий случай)
    'http://localhost:3000',
    'http://127.0.0.1:3000'
].filter(Boolean); // Убираем undefined, если FRONTEND_URL не задан

// 💎 УПРОЩЕННАЯ КОНФИГУРАЦИЯ CORS: Используем массив напрямую
// Библиотека 'cors' автоматически обработает массив origins с поддержкой credentials
const corsOptions = {
    origin: allowedOrigins, // 👈 ‼️ БИБЛИОТЕКА 'cors' ОБРАБОТАЕТ ЭТО АВТОМАТИЧЕСКИ
    credentials: true, // 👈 КРИТИЧЕСКИ ВАЖНО для httpOnly cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
        'Content-Type', 
        'Authorization', 
        'X-Requested-With',
        'Accept',
        'Origin',
        'Access-Control-Request-Method',
        'Access-Control-Request-Headers',
        'x-user-id' // Для dev bypass аутентификации
    ],
    optionsSuccessStatus: 200
};

console.log('🔄 [CORS] Включен для origins:', allowedOrigins.join(', '));
app.use(cors(corsOptions));

// Остальные middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" } // ⚠️ Важно для Vite
}));
app.use(compression());
app.use(morgan('dev'));
app.use(cookieParser()); // Для работы с httpOnly cookies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // максимум 100 запросов с одного IP
  message: 'Слишком много запросов с этого IP, попробуйте позже',
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // максимум 5 попыток входа/регистрации
  message: 'Слишком много попыток входа, попробуйте позже',
  skipSuccessfulRequests: true,
});

const searchLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 минута
  max: 30, // максимум 30 поисковых запросов в минуту
  message: 'Слишком много поисковых запросов, попробуйте позже',
});

// Применяем rate limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/', authLimiter);
app.use('/api/search', searchLimiter);

// Prometheus metrics middleware (должен быть после CORS, но до других middleware)
app.use(metricsMiddleware);

// Обработка preflight OPTIONS запросов
app.options('*', cors(corsOptions));

// ActivityPub routes (публичные, не требуют JWT, должны быть до JWT middleware)
// Загружаем асинхронно с обработкой ошибок
(async () => {
  try {
    const activityPubRoutes = await import('./routes/activitypub.js');
    app.use('/', activityPubRoutes.default);
    console.log('✅ ActivityPub routes загружены');
  } catch (error) {
    console.warn('⚠️ ActivityPub routes не загружены:', error.message);
  }
})();

// Auth routes (должны быть до JWT middleware, так как содержат публичные endpoints)
app.use('/api/auth', authRouter);

// 💎 Промпт 4.1: Profile routes (должны быть до JWT middleware для публичного доступа)
(async () => {
  try {
    const profileRoutes = await import('./routes/profileRoutes.js');
    app.use('/api/profiles', profileRoutes.default);
    console.log('✅ Profile routes загружены');
  } catch (error) {
    console.warn('⚠️ Profile routes не загружены:', error.message);
  }
})();

// JWT Authentication Middleware (для защищенных endpoints)
app.use(authenticateJWT);

// 💎 Промпт 9.5: Media routes (требуют аутентификации, должны быть ПОСЛЕ JWT middleware)
(async () => {
  try {
    const mediaRoutes = await import('./routes/mediaRoutes.js');
    app.use('/api/media', mediaRoutes.default);
    console.log('✅ Media routes загружены');
  } catch (error) {
    console.warn('⚠️ Media routes не загружены:', error.message);
  }
})();

// 💎 Промпт 10.4: Search routes (публичный, но может быть защищен)
(async () => {
  try {
    const searchRoutes = await import('./routes/searchRoutes.js');
    app.use('/api/search', searchRoutes.default);
    console.log('✅ Search routes загружены');
  } catch (error) {
    console.warn('⚠️ Search routes не загружены:', error.message);
  }
})();

// Health check endpoints (for Kubernetes probes)
app.use('/', healthRouter);

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
    try {
        res.set('Content-Type', register.contentType);
        const metrics = await getMetrics();
        res.end(metrics);
    } catch (error) {
        console.error('❌ Ошибка получения метрик:', error);
        res.status(500).end();
    }
});

// Test API endpoint
app.get('/api/test', (req, res) => {
    res.json({ 
        success: true,
        message: 'USSR X Backend API работает! 🇷🇺',
        endpoints: [
            'GET  /health',
            'GET  /api/test', 
            'POST /api/auth/register',
            'POST /api/auth/login'
        ],
        timestamp: new Date().toISOString()
    });
});

// Auth endpoints
app.post('/api/auth/register', async (req, res) => {
    console.log('📥 Получен запрос на регистрацию:', {
        username: req.body?.username,
        email: req.body?.email,
        hasPassword: !!req.body?.password
    });
    
    try {
        const { username, email, password, displayName } = req.body;
        
        // Валидация
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Все поля обязательны для заполнения'
            });
        }
        
        // Проверка email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Некорректный формат email'
            });
        }
        
        // Проверка существования пользователя
        const exists = await userService.checkUserExists(email, username);
        if (exists.emailExists) {
            return res.status(409).json({
                success: false,
                message: 'Пользователь с таким email уже существует',
                code: 'EMAIL_EXISTS'
            });
        }
        if (exists.usernameExists) {
            return res.status(409).json({
                success: false,
                message: 'Пользователь с таким именем уже существует',
                code: 'USER_EXISTS'
            });
        }
        
        // Создание пользователя в БД
        const user = await userService.createUser({
            username,
            email,
            password,
            displayName
        });
        
        // 💎 Промпт 10.3: ВЫЗОВ ИНДЕКСАЦИИ (не ждем 'await', пусть работает в фоне)
        const { indexUser } = await import('./services/searchService.js');
        indexUser(user).catch(console.error);
        
        // Генерация JWT токенов
        const tokens = generateTokens(user.id, user.username);
        
        console.log('✅ Регистрация успешна:', user.username);
        
        // Устанавливаем httpOnly cookies для токенов
        res.cookie('accessToken', tokens.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 3600000 // 1 час
        });
        
        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/api/auth/refresh',
            maxAge: 7 * 24 * 3600000 // 7 дней
        });
        
        res.status(201).json({
            success: true,
            message: 'Пользователь успешно зарегистрирован! 🎉',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                displayName: user.displayName,
                partyRank: user.partyRank,
                partyNumber: user.partyNumber,
                points: user.points,
                level: user.level,
                isVerified: user.isVerified,
                isOnline: user.isOnline,
                createdAt: user.createdAt
            },
            tokens: {
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken
            }
        });
        
    } catch (error) {
        console.error('❌ Ошибка при регистрации:', error);
        
        if (error.message === 'USER_EXISTS' || error.message === 'EMAIL_EXISTS') {
            return res.status(409).json({
                success: false,
                message: error.message === 'USER_EXISTS' 
                    ? 'Пользователь с таким именем уже существует'
                    : 'Пользователь с таким email уже существует',
                code: error.message
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Внутренняя ошибка сервера'
        });
    }
});

app.post('/api/auth/login', async (req, res) => {
    console.log('📥 Получен запрос на вход:', {
        email: req.body?.email,
        hasPassword: !!req.body?.password
    });
    
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email и пароль обязательны'
            });
        }
        
        // Поиск пользователя в БД
        const user = await userService.findUserByEmail(email);
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Неверный email или пароль'
            });
        }
        
        // Проверка пароля
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Неверный email или пароль'
            });
        }
        
        // Обновление онлайн статуса
        await userService.updateUserOnlineStatus(user.id, true);
        
        // Генерация JWT токенов
        const tokens = generateTokens(user.id, user.username);
        
        console.log('✅ Вход успешен:', user.username);
        
        // Устанавливаем httpOnly cookies для токенов
        res.cookie('accessToken', tokens.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 3600000 // 1 час
        });
        
        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/api/auth/refresh',
            maxAge: 7 * 24 * 3600000 // 7 дней
        });
        
        res.json({
            success: true,
            message: 'Вход выполнен успешно! 🔐',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                displayName: user.displayName,
                partyRank: user.partyRank,
                partyNumber: user.partyNumber,
                points: user.points,
                level: user.level,
                isVerified: user.isVerified,
                isOnline: true,
                createdAt: user.createdAt
            },
            tokens: {
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken
            }
        });
        
    } catch (error) {
        console.error('❌ Ошибка при входе:', error);
        res.status(500).json({
            success: false,
            message: 'Внутренняя ошибка сервера'
        });
    }
});

// Notifications endpoint (требует аутентификации)
app.get('/api/notifications', async (req, res) => {
    console.log('📥 Получен запрос на уведомления');
    
    try {
        // Получаем userId из JWT токена (устанавливается в authenticateJWT middleware)
        const userId = req.user?.id || req.user?.userId;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        const notifications = await notificationService.getUserNotifications(userId, {
            limit: parseInt(req.query.limit) || 50,
            unreadOnly: req.query.unreadOnly === 'true'
        });
        
        res.json(notifications);
    } catch (error) {
        console.error('❌ Ошибка получения уведомлений:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки уведомлений'
        });
    }
});

// Messages endpoints (пустые массивы для новых пользователей)
app.get('/api/messages', (req, res) => {
    console.log('📥 Получен запрос на список чатов');
    // Пока возвращаем пустой массив чатов
    res.json({ chats: [] });
});

app.get('/api/messages/:chatId', (req, res) => {
    console.log(`📥 Получен запрос на сообщения чата: ${req.params.chatId}`);
    // Пока возвращаем пустой массив сообщений
    res.json({ messages: [] });
});

// Posts endpoint (публичный, но может фильтровать по userId)
app.get('/api/posts', async (req, res) => {
    console.log('📥 Получен запрос на посты');
    
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const filter = req.query.filter || 'all';
        // Получаем userId из JWT токена если пользователь авторизован
        const userId = req.user?.id || req.user?.userId || req.query.userId || null;
        
        // Используем FeedService для алгоритма ленты
        if (userId && filter === 'for_you') {
            const result = await feedService.getFeedForUser(userId, {
                page,
                limit,
                filter: 'for_you'
            });
            
            return res.json({
                success: true,
                posts: result.posts,
                pagination: result.pagination
            });
        }
        
        // Для остальных случаев используем PostService
        const result = await postService.getPosts({
            page,
            limit,
            userId,
            filter
        });
        
        res.json({
            success: true,
            posts: result.posts,
            pagination: result.pagination
        });
    } catch (error) {
        console.error('❌ Ошибка получения постов:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки постов'
        });
    }
});

// Create post endpoint (требует аутентификации)
app.post('/api/posts', async (req, res) => {
    console.log('📥 Получен запрос на создание поста');
    
    try {
        // Получаем userId из JWT токена
        const userId = req.user?.id || req.user?.userId;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        const { content, mediaUrls, hashtags, visibility } = req.body;
        
        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'content обязателен'
            });
        }
        
        const post = await postService.createPost({
            userId,
            content,
            mediaUrls: mediaUrls || [],
            hashtags: hashtags || [],
            visibility: visibility || 'public'
        });
        
        // 💎 Промпт 10.3: ВЫЗОВ ИНДЕКСАЦИИ (не ждем 'await')
        const { indexPost } = await import('./services/searchService.js');
        indexPost(post).catch(console.error);
        
        // 💎 Промпт 8.8: Отправляем real-time обновление через WebSocket
        if (app.locals.io) {
            // Отправляем подписчикам пользователя (в личные комнаты)
            const followers = await subscriptionService.getFollowers(userId, { limit: 1000 });
            followers.forEach(follower => {
                app.locals.io.to(`user:${follower.id}`).emit('new_post', post);
            });
            
            // Отправляем в общий канал для трендов
            app.locals.io.emit('new_post_public', post);
        }
        
        // Инвалидируем кэш лент
        await cacheService.invalidatePost(post.id);
        
        res.status(201).json({
            success: true,
            message: 'Пост успешно создан!',
            post
        });
    } catch (error) {
        console.error('❌ Ошибка создания поста:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка создания поста'
        });
    }
});

// Subscription endpoints (требуют аутентификации)
app.post('/api/users/:userId/follow', async (req, res) => {
    console.log('📥 Получен запрос на подписку');
    
    try {
        const followerId = req.user?.id || req.user?.userId;
        const followingId = req.params.userId;
        
        if (!followerId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        const result = await subscriptionService.follow(followerId, followingId);
        
        res.json({
            success: true,
            message: result.alreadyFollowing ? 'Уже подписаны' : 'Подписка успешна',
            ...result
        });
    } catch (error) {
        console.error('❌ Ошибка подписки:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Ошибка подписки'
        });
    }
});

app.delete('/api/users/:userId/follow', async (req, res) => {
    console.log('📥 Получен запрос на отписку');
    
    try {
        const followerId = req.user?.id || req.user?.userId;
        const followingId = req.params.userId;
        
        if (!followerId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        const success = await subscriptionService.unfollow(followerId, followingId);
        
        res.json({
            success,
            message: success ? 'Отписка успешна' : 'Подписка не найдена'
        });
    } catch (error) {
        console.error('❌ Ошибка отписки:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка отписки'
        });
    }
});

app.get('/api/users/:userId/following', async (req, res) => {
    try {
        const userId = req.params.userId;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        
        const following = await subscriptionService.getFollowing(userId, { limit, offset });
        
        res.json({
            success: true,
            following
        });
    } catch (error) {
        console.error('❌ Ошибка получения подписок:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки подписок'
        });
    }
});

app.get('/api/users/:userId/followers', async (req, res) => {
    try {
        const userId = req.params.userId;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        
        const followers = await subscriptionService.getFollowers(userId, { limit, offset });
        
        res.json({
            success: true,
            followers
        });
    } catch (error) {
        console.error('❌ Ошибка получения подписчиков:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки подписчиков'
        });
    }
});

app.get('/api/users/:userId/stats', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        const stats = await subscriptionService.getStats(userId);
        
        res.json({
            success: true,
            stats
        });
    } catch (error) {
        console.error('❌ Ошибка получения статистики:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки статистики'
        });
    }
});

// User profile endpoint
app.get('/api/users/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        const user = await userService.findUserById(userId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Пользователь не найден'
            });
        }
        
        // Получаем статистику подписок
        const stats = await subscriptionService.getStats(userId);
        
        res.json({
            success: true,
            user: {
                ...user,
                ...stats
            }
        });
    } catch (error) {
        console.error('❌ Ошибка получения профиля:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки профиля'
        });
    }
});

// Trending posts endpoint
app.get('/api/posts/trending', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        
        const posts = await feedService.getTrendingPosts(limit);
        
        res.json({
            success: true,
            posts
        });
    } catch (error) {
        console.error('❌ Ошибка получения трендовых постов:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки трендовых постов'
        });
    }
});

// Like endpoints (требуют аутентификации)
app.post('/api/posts/:postId/like', async (req, res) => {
    try {
        const userId = req.user?.id || req.user?.userId;
        const postId = req.params.postId;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        const result = await likeService.likePost(userId, postId);
        
        // Отправляем real-time обновление через WebSocket
        if (app.locals.io) {
            app.locals.io.to(`post:${postId}`).emit('post_liked', {
                postId,
                userId,
                likesCount: result.likesCount || 0
            });
            
            // Отправляем уведомление через WebSocket
            if (result.notification) {
                app.locals.io.to(`notifications:${result.notification.user_id}`).emit('new_notification', {
                    notification: result.notification
                });
            }
        }
        
        // Инвалидируем кэш поста
        await cacheService.invalidatePost(postId);
        
        res.json({
            success: true,
            liked: result.liked,
            message: result.alreadyLiked ? 'Уже лайкнуто' : 'Пост лайкнут'
        });
    } catch (error) {
        console.error('❌ Ошибка лайка:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Ошибка лайка'
        });
    }
});

app.delete('/api/posts/:postId/like', async (req, res) => {
    try {
        const userId = req.user?.id || req.user?.userId;
        const postId = req.params.postId;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        const result = await likeService.unlikePost(userId, postId);
        
        // Отправляем real-time обновление через WebSocket
        if (app.locals.io && result.success) {
            app.locals.io.to(`post:${postId}`).emit('post_unliked', {
                postId,
                userId,
                likesCount: result.likesCount || 0
            });
        }
        
        // Инвалидируем кэш поста
        if (result.success) {
            await cacheService.invalidatePost(postId);
        }
        
        res.json({
            success: result.success,
            liked: false,
            message: result.success ? 'Лайк удален' : 'Лайк не найден'
        });
    } catch (error) {
        console.error('❌ Ошибка удаления лайка:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка удаления лайка'
        });
    }
});

app.post('/api/posts/:postId/toggle-like', async (req, res) => {
    try {
        const userId = req.user?.id || req.user?.userId;
        const postId = req.params.postId;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        const result = await likeService.toggleLike(userId, postId);
        
        res.json({
            success: true,
            liked: result.liked,
            action: result.action
        });
    } catch (error) {
        console.error('❌ Ошибка переключения лайка:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка переключения лайка'
        });
    }
});

app.get('/api/posts/:postId/likes', async (req, res) => {
    try {
        const postId = req.params.postId;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        
        const likes = await likeService.getPostLikes(postId, { limit, offset });
        
        res.json({
            success: true,
            likes
        });
    } catch (error) {
        console.error('❌ Ошибка получения лайков:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки лайков'
        });
    }
});

// Comment endpoints
app.post('/api/posts/:postId/comments', async (req, res) => {
    try {
        const userId = req.user?.id || req.user?.userId;
        const postId = req.params.postId;
        const { content, parentCommentId } = req.body;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'content обязателен'
            });
        }
        
        const comment = await commentService.createComment({
            userId,
            postId,
            content,
            parentCommentId: parentCommentId || null
        });
        
        // Отправляем real-time обновление через WebSocket
        if (app.locals.io) {
            app.locals.io.to(`post:${postId}`).emit('new_comment', {
                postId,
                comment
            });
            
            // Отправляем уведомления через WebSocket
            if (comment.notification) {
                app.locals.io.to(`notifications:${comment.notification.user_id}`).emit('new_notification', {
                    notification: comment.notification
                });
            }
            
            if (comment.replyNotification) {
                app.locals.io.to(`notifications:${comment.replyNotification.user_id}`).emit('new_notification', {
                    notification: comment.replyNotification
                });
            }
        }
        
        // Инвалидируем кэш поста
        await cacheService.invalidatePost(postId);
        
        res.status(201).json({
            success: true,
            message: 'Комментарий создан',
            comment
        });
    } catch (error) {
        console.error('❌ Ошибка создания комментария:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Ошибка создания комментария'
        });
    }
});

app.get('/api/posts/:postId/comments', async (req, res) => {
    try {
        const postId = req.params.postId;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const includeReplies = req.query.includeReplies !== 'false';
        
        const result = await commentService.getPostComments(postId, {
            limit,
            offset,
            includeReplies
        });
        
        res.json({
            success: true,
            comments: result.comments,
            pagination: result.pagination
        });
    } catch (error) {
        console.error('❌ Ошибка получения комментариев:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки комментариев'
        });
    }
});

app.delete('/api/comments/:commentId', async (req, res) => {
    try {
        const userId = req.user?.id || req.user?.userId;
        const commentId = req.params.commentId;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Требуется авторизация'
            });
        }
        
        const success = await commentService.deleteComment(commentId, userId);
        
        res.json({
            success,
            message: success ? 'Комментарий удален' : 'Комментарий не найден или нет прав'
        });
    } catch (error) {
        console.error('❌ Ошибка удаления комментария:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка удаления комментария'
        });
    }
});

// Search endpoints
app.get('/api/search/users', async (req, res) => {
    try {
        const query = req.query.q || '';
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;
        
        const users = await searchService.searchUsers(query, { limit, offset });
        
        res.json({
            success: true,
            users
        });
    } catch (error) {
        console.error('❌ Ошибка поиска пользователей:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка поиска пользователей'
        });
    }
});

app.get('/api/search/posts', async (req, res) => {
    try {
        const query = req.query.q || '';
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;
        const hashtagsParam = req.query.hashtags;
        const hashtags = hashtagsParam ? (Array.isArray(hashtagsParam) ? hashtagsParam : [hashtagsParam]) : [];
        
        const result = await searchService.searchPosts(query, { limit, offset, hashtags });
        
        res.json({
            success: true,
            posts: result.posts,
            pagination: result.pagination
        });
    } catch (error) {
        console.error('❌ Ошибка поиска постов:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка поиска постов'
        });
    }
});

app.get('/api/search/hashtags', async (req, res) => {
    try {
        const query = req.query.q || '';
        const limit = parseInt(req.query.limit) || 20;
        
        const hashtags = await searchService.searchHashtags(query, { limit });
        
        res.json({
            success: true,
            hashtags
        });
    } catch (error) {
        console.error('❌ Ошибка поиска хештегов:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка поиска хештегов'
        });
    }
});

app.get('/api/search', async (req, res) => {
    try {
        const query = req.query.q || '';
        const limit = parseInt(req.query.limit) || 10;
        
        const result = await searchService.globalSearch(query, { limit });
        
        res.json({
            success: true,
            ...result
        });
    } catch (error) {
        console.error('❌ Ошибка глобального поиска:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка поиска'
        });
    }
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `API endpoint ${req.originalUrl} не найден`,
        availableEndpoints: [
            'GET  /health',
            'GET  /api/test',
            'POST /api/auth/register',
            'POST /api/auth/login',
            'GET  /api/notifications',
            'GET  /api/messages',
            'GET  /api/messages/:chatId',
            'GET  /api/posts',
            'GET  /api/posts/trending',
            'POST /api/posts',
            'POST /api/posts/:postId/like',
            'DELETE /api/posts/:postId/like',
            'POST /api/posts/:postId/toggle-like',
            'GET  /api/posts/:postId/likes',
            'POST /api/posts/:postId/comments',
            'GET  /api/posts/:postId/comments',
            'DELETE /api/comments/:commentId',
            'GET  /api/search',
            'GET  /api/search/users',
            'GET  /api/search/posts',
            'GET  /api/search/hashtags',
            'GET  /api/users/:userId',
            'GET  /api/users/:userId/following',
            'GET  /api/users/:userId/followers',
            'GET  /api/users/:userId/stats',
            'POST /api/users/:userId/follow',
            'DELETE /api/users/:userId/follow'
        ]
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('❌ Ошибка сервера:', err);
    res.status(500).json({
        success: false,
        message: 'Внутренняя ошибка сервера'
    });
});

// 💎 Промпт 8.1: Экспортируем io для использования в endpoints
app.locals.io = io;
// 💎 Промпт 3.10: Делаем io доступным через global для postService
global.app = app;

// Запуск сервера с подключением к БД
async function startServer() {
    try {
        // Подключение к базам данных
        console.log('🔄 Подключение к базам данных...');
        await connectDatabases();
        console.log('✅ Базы данных подключены');
        
        // 💎 Промпт 9.2: ИНИЦИАЛИЗАЦИЯ MINIO (ПОСЛЕ connectDatabases)
        await initMinIO();
        
        // 💎 Промпт 10.1: ИНИЦИАЛИЗАЦИЯ ELASTICSEARCH
        await initElasticsearch();
        
        // 💎 Промпт 3: ИНИЦИАЛИЗАЦИЯ CACHE WARMER И TRENDING SERVICE
        const cacheWarmer = await import('./services/cache-warmer.js');
        const trendingCacheService = await import('./services/trending-cache-service.js');
        
        // Warmup cache on startup (async, don't block)
        cacheWarmer.default.warmup().catch(console.error);
        
        // Start trending refresh schedule
        trendingCacheService.default.startRefreshSchedule();
        
        // Запуск Express сервера с WebSocket
        httpServer.listen(PORT, '0.0.0.0', () => {
            console.log('🚀 USSR X Backend Server запущен!');
            console.log(`📍 Порт: ${PORT}`);
            console.log(`🌐 Health: http://localhost:${PORT}/health`);
            console.log(`🔌 API: http://localhost:${PORT}/api/test`);
            console.log(`📱 Frontend: http://localhost:5174 (и http://localhost:5173)`);
            console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
            console.log('⏰', new Date().toLocaleString('ru-RU'));
            console.log('🔧 CORS настроен для localhost:5173, localhost:5174 и production');
            console.log('💾 PostgreSQL интеграция активна');
            console.log('⚡ WebSocket real-time обновления активны');
        });
    } catch (error) {
        console.error('❌ Ошибка запуска сервера:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('🛑 Получен SIGTERM, завершение работы...');
    await disconnectDatabases();
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('🛑 Получен SIGINT, завершение работы...');
    await disconnectDatabases();
    process.exit(0);
});

// Экспортируем app и httpServer для тестов
export { app, httpServer };

// Запуск сервера только если файл запущен напрямую (не в тестах)
if (process.env.NODE_ENV !== 'test') {
    startServer();
}
