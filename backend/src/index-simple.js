// USSR X Backend - Simplified Version for Testing
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(compression());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        service: 'USSR X Backend',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        message: 'Сервер работает успешно! 🚀'
    });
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
app.post('/api/auth/register', (req, res) => {
    console.log('📥 Получен запрос на регистрацию:', req.body);
    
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
    
    // Имитация успешной регистрации
    setTimeout(() => {
        res.status(201).json({
            success: true,
            message: 'Пользователь успешно зарегистрирован! 🎉',
            user: {
                id: 'usr_' + Date.now(),
                username: username,
                email: email,
                displayName: displayName || username,
                partyRank: 'Рядовой',
                points: 0,
                level: 1,
                isVerified: false,
                isOnline: true,
                createdAt: new Date().toISOString()
            }
        });
    }, 500); // Небольшая задержка для реалистичности
});

app.post('/api/auth/login', (req, res) => {
    console.log('📥 Получен запрос на вход:', req.body);
    
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email и пароль обязательны'
        });
    }
    
    // Имитация успешного входа
    setTimeout(() => {
        res.json({
            success: true,
            message: 'Вход выполнен успешно! 🔐',
            user: {
                id: 'usr_12345',
                username: 'comrade_ivan',
                email: email,
                displayName: 'Товарищ Иванов',
                partyRank: 'Сержант',
                points: 100,
                level: 2,
                isOnline: true,
                lastSeen: new Date().toISOString()
            }
        });
    }, 500);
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
            'POST /api/auth/login'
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

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log('🚀 USSR X Backend Server запущен!');
    console.log(`📍 Порт: ${PORT}`);
    console.log(`🌐 Health check: http://localhost:${PORT}/health`);
    console.log(`🔌 API Test: http://localhost:${PORT}/api/test`);
    console.log(`📱 Frontend: http://localhost:5173`);
    console.log('⏰', new Date().toLocaleString('ru-RU'));
});
