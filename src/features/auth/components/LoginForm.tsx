/**
 * Форма входа в советском стиле
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api/auth-client';
import { useAuthStore } from '@/store/authStore';
import { router } from '@/lib/router';

interface LoginFormData {
  email: string;
  password: string;
}

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { setUser, setTokens } = useAuthStore();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      const response = await apiClient.post<{
        success: boolean;
        user: any;
        tokens: { accessToken: string; refreshToken: string };
      }>('/api/auth/login', {
        email: data.email,
        password: data.password,
      });

      const { user, tokens } = response;

      // Сохраняем токены
      setTokens(tokens.accessToken, tokens.refreshToken);

      // Загружаем полный профиль пользователя
      try {
        const profileResponse = await apiClient.get<{
          success: boolean;
          user: any;
        }>('/api/auth/me');

        if (profileResponse.success && profileResponse.user) {
          // Сохраняем полный профиль в store
          setUser(profileResponse.user);
          
          toast({
            title: '🚩 Добро пожаловать обратно!',
            description: `С возвращением, товарищ ${profileResponse.user.displayName}`,
            variant: 'success',
          });
        } else {
          // Fallback на минимальные данные из ответа логина
          setUser(user);
          toast({
            title: '🚩 Добро пожаловать обратно!',
            description: `С возвращением, товарищ ${user.displayName}`,
            variant: 'success',
          });
        }
      } catch (profileError) {
        // Если не удалось загрузить профиль, используем данные из ответа логина
        console.warn('Не удалось загрузить полный профиль:', profileError);
        setUser(user);
        toast({
          title: '🚩 Добро пожаловать обратно!',
          description: `С возвращением, товарищ ${user.displayName}`,
          variant: 'success',
        });
      }

      // КРИТИЧНО: Проверяем состояние store ПЕРЕД навигацией
      // Это гарантирует, что guard в App.tsx увидит актуальное состояние
      const storeState = useAuthStore.getState();
      const hasTokens = !!(storeState.accessToken && storeState.refreshToken);
      const hasUser = !!storeState.user;
      const isAuthSet = storeState.isAuthenticated;

      if (process.env.NODE_ENV === 'development') {
        console.log('🔍 [Login] Store state check:', {
          hasTokens,
          hasUser,
          isAuthenticated: isAuthSet,
          accessToken: storeState.accessToken ? 'present' : 'missing',
          refreshToken: storeState.refreshToken ? 'present' : 'missing',
          userId: storeState.user?.id || 'none'
        });
      }

      // FALLBACK: Если isAuthenticated не установлен, принудительно устанавливаем
      if (!isAuthSet && hasTokens && hasUser) {
        if (process.env.NODE_ENV === 'development') {
          console.warn('⚠️ [Login] isAuthenticated was false despite having tokens and user - forcing true');
        }
        useAuthStore.setState({ isAuthenticated: true });
      }

      // ФИНАЛЬНАЯ ПРОВЕРКА перед навигацией
      const finalState = useAuthStore.getState();
      const finalIsAuthenticated = finalState.isAuthenticated || (finalState.user && finalState.accessToken);

      if (process.env.NODE_ENV === 'development') {
        console.log('✅ [Login] Final state before navigation:', {
          isAuthenticated: finalIsAuthenticated,
          hasUser: !!finalState.user,
          hasAccessToken: !!finalState.accessToken,
          hasRefreshToken: !!finalState.refreshToken,
          userId: finalState.user?.id || 'none'
        });
      }

      if (!finalIsAuthenticated) {
        throw new Error('Критическая ошибка: состояние аутентификации не установлено');
      }

      // Навигация на главную страницу через унифицированный роутер
      // КРИТИЧНО: Используем ТОЛЬКО клиентскую маршрутизацию
      if (process.env.NODE_ENV === 'development') {
        console.log('🧭 [Login] Navigating to home - store state is authenticated');
      }
      router.navigate('home');
    } catch (error: any) {
      toast({
        title: 'Ошибка входа',
        description: error.message || 'Неверный email или пароль',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      {/* Советский фон */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-soviet-red-900/20 to-black" />

      <Card className="glass-card w-full max-w-md p-8 relative z-10 border-soviet-red-600/30">
        <CardHeader>
          {/* Заголовок */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-soviet-gold-400 mb-2 neon-text">
              🚩 USSR X
            </h1>
            <p className="text-gray-400">
              Вход в социальную сеть
            </p>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <Label htmlFor="email" className="text-soviet-gold-400">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email', {
                  required: 'Обязательное поле'
                })}
                className="bg-black/60 border-soviet-red-600/30 text-white focus:border-soviet-gold-400"
                placeholder="lenin@ussrx.social"
              />
              {errors.email && (
                <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password" className="text-soviet-gold-400">
                Пароль
              </Label>
              <Input
                id="password"
                type="password"
                {...register('password', {
                  required: 'Обязательное поле'
                })}
                className="bg-black/60 border-soviet-red-600/30 text-white focus:border-soviet-gold-400"
                placeholder="- - - - - - - - "
              />
              {errors.password && (
                <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Забыли пароль */}
            <div className="text-right">
              <a
                href="/forgot-password"
                className="text-sm text-soviet-gold-400 hover:text-soviet-gold-300"
              >
                Забыли пароль?
              </a>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full soviet-button"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <span className="animate-spin mr-2">⚙️</span>
                  Вход...
                </span>
              ) : (
                '🚩 ВОЙТИ'
              )}
            </Button>
          </form>

          {/* Регистрация */}
          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Нет аккаунта?{' '}
              <a
                href="/register"
                className="text-soviet-gold-400 hover:text-soviet-gold-300 font-semibold"
              >
                Зарегистрироваться
              </a>
            </p>
          </div>

          {/* Советский слоган */}
          <div className="mt-8 text-center border-t border-soviet-red-600/30 pt-6">
            <p className="text-xs text-soviet-red-500 uppercase tracking-wider">
              ⭐ Пролетарии всех стран, соединяйтесь! ⭐
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

