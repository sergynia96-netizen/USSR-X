// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Login Page Component (Промпт 1.2)                               ║
// ║              Страница входа с react-hook-form и zod                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../store/authStore';
import { router } from '../lib/router';
import { apiClient } from '../lib/api/auth-client';

// Схема валидации Zod (синхронизирована с Joi)
const loginSchema = z.object({
  email: z.string().email('Некорректный email'),
  password: z.string().min(1, 'Пароль не может быть пустым'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const [apiError, setApiError] = useState<string | null>(null);
  const setUser = useAuthStore((state) => state.setUser);
  const setTokens = useAuthStore((state) => state.setTokens);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setApiError(null);
    console.log('🚀 [Login] Отправка данных:', { email: data.email, hasPassword: !!data.password });
    
    try {
      // 💎 Вызов API (Промпт 1.1)
      const response = await apiClient.post<{
        success: boolean;
        user?: any;
        message?: string;
      }>('/api/auth/login', data);
      
      if (response.success && response.user) {
        console.log('✅ [Login] Успешный вход, юзер:', response.user);
        
        // 💎 Обновление State (Промпт 1.3)
        // Токены устанавливаются в httpOnly cookies, но мы можем сохранить user в store
        setUser({
          id: response.user.id,
          username: response.user.username,
          email: response.user.email,
          displayName: response.user.displayName || response.user.username,
          avatarUrl: response.user.avatarUrl,
          rank: response.user.rank || 'Рядовой',
          propagandaLevel: response.user.propagandaLevel || 0,
          achievements: response.user.achievements || [],
          stats: response.user.stats || {
            posts: 0,
            following: 0,
            followers: 0
          }
        });
        
        // Токены в cookies, но для совместимости можем установить пустые строки
        // (или получить их из cookies через /api/auth/me)
        setTokens('', ''); // Токены в httpOnly cookies
        
        // 💎 Редирект
        router.navigate('home');
      } else {
        throw new Error(response.message || 'Неизвестная ошибка входа');
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Неизвестная ошибка';
      console.error('❌ [Login] Ошибка входа:', errorMessage);

      // 💎 ЛОВИМ КОНКРЕТНЫЕ ОШИБКИ (Промпт 1.10)
      if (errorMessage.includes('Неверный email или пароль')) {
        // Ошибка, затрагивающая оба поля
        setError('email', { type: 'api', message: ' ' });
        setError('password', { type: 'api', message: 'Неверный email или пароль' });
      } else if (errorMessage.includes('Email обязателен')) {
        setError('email', { type: 'api', message: errorMessage });
      } else {
        // Общая ошибка (например, 500)
        setApiError(errorMessage);
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="w-full max-w-md p-8">
        <div className="glassmorphic rounded-2xl p-8 border border-red-900/30">
          <h2 className="text-3xl font-bold mb-2 text-white">🚩 Вход в USSR X</h2>
          <p className="text-gray-400 mb-8">Добро пожаловать обратно, товарищ!</p>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* 💎 Общая ошибка API */}
            {apiError && (
              <div className="p-3 text-center text-white bg-red-800 rounded-md">
                {apiError}
              </div>
            )}
            
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm mb-2 text-gray-300">
                Email (Почта)
              </label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600"
                placeholder="tovarisch@ussr-x.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>
            
            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm mb-2 text-gray-300">
                Пароль
              </label>
              <input
                id="password"
                type="password"
                {...register('password')}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-600"
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
              )}
            </div>
            
            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Вход...' : 'Войти'}
            </button>
            
            {/* Register Link */}
            <p className="text-center text-gray-400">
              Нет аккаунта?{' '}
              <button
                type="button"
                onClick={() => router.navigate('register')}
                className="text-red-500 hover:text-red-400 font-bold transition-colors"
              >
                Зарегистрироваться
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

