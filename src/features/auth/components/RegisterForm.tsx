// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REGISTER FORM                                        ║
// ║              Форма регистрации с унифицированной навигацией                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api/auth-client';
import { useAuthStore } from '@/store/authStore';
import { router } from '@/lib/router';

// 💎 ZOD СХЕМА РЕГИСТРАЦИИ
const registerSchema = z.object({
  username: z.string().min(3, 'Минимум 3 символа').max(30, 'Максимум 30 символов'),
  email: z.string().email('Некорректный email'),
  displayName: z.string().min(2, 'Минимум 2 символа').max(50, 'Максимум 50 символов').optional(),
  password: z.string().min(8, 'Минимум 8 символов'), // 👈 'password' как строка
  confirmPassword: z.string().min(8, 'Минимум 8 символов'), // 👈 'confirmPassword'
}).refine(data => data.password === data.confirmPassword, {
  message: 'Пароли не совпадают',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const setUser = useAuthStore((state) => state.setUser);
  const setTokens = useAuthStore((state) => state.setTokens);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  // 💎 ИСПРАВЛЕННЫЙ onSubmit: отправляет password как строку
  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);

    try {
      console.log('🚀 [Register] 1. Данные из формы (react-hook-form):', {
        username: data.username,
        email: data.email,
        displayName: data.displayName,
        passwordType: typeof data.password,
        passwordLength: data.password?.length || 0,
        passwordIsString: typeof data.password === 'string'
      });

      // 'data' теперь 100% содержит 'password: string'
      const { confirmPassword, ...apiData } = data; // Убираем 'confirmPassword'

      console.log('🚀 [Register] 2. Отправка в API (apiData):', {
        ...apiData,
        password: apiData.password ? `[${apiData.password.length} символов, тип: ${typeof apiData.password}]` : 'ОТСУТСТВУЕТ'
      });

      const response = await apiClient.post<{
        success: boolean;
        user: any;
        tokens: { accessToken: string; refreshToken: string };
        message?: string;
      }>('/api/auth/register', apiData); // 💎 Отправляем apiData с реальным password как строкой

      if (!response?.tokens?.accessToken) {
        throw new Error('Сервер не выдал мандаты');
      }

      // ╔════════════════════════════════════════════════════════════════════════════╗
      // ║              УПРОЩЕННАЯ ОПЕРАЦИЯ РЕГИСТРАЦИИ                                 ║
      // ║              Доверяем Zustand persist middleware и клиентской маршрутизации║
      // ╚════════════════════════════════════════════════════════════════════════════╝
      
      // 1. Формируем профиль пользователя
      const minimalUser = {
        id: response.user.id,
        username: response.user.username,
        email: response.user.email,
        displayName: response.user.displayName || response.user.username,
        avatarUrl: response.user.avatarUrl || null,
        rank: response.user.rank || 'Новобранец',
        propagandaLevel: 0,
        achievements: [],
        stats: { posts: 0, following: 0, followers: 0 },
        ...response.user
      };

      // 2. Сохраняем токены и пользователя в Zustand store
      // КРИТИЧНО: Zustand persist middleware автоматически сохранит в localStorage
      setTokens(response.tokens.accessToken, response.tokens.refreshToken);
      setUser(minimalUser);

      // 3. КРИТИЧНО: Проверяем состояние store ПЕРЕД навигацией
      // Это гарантирует, что guard в App.tsx увидит актуальное состояние
      const storeState = useAuthStore.getState();
      const hasTokens = !!(storeState.accessToken && storeState.refreshToken);
      const hasUser = !!storeState.user;
      const isAuthSet = storeState.isAuthenticated;

      if (process.env.NODE_ENV === 'development') {
        console.log('🔍 [Register] Store state check:', {
          hasTokens,
          hasUser,
          isAuthenticated: isAuthSet,
          accessToken: storeState.accessToken ? 'present' : 'missing',
          refreshToken: storeState.refreshToken ? 'present' : 'missing',
          userId: storeState.user?.id || 'none'
        });
      }

      // 4. FALLBACK: Если isAuthenticated не установлен, принудительно устанавливаем
      // Это защита от гонок состояний между setTokens и setUser
      if (!isAuthSet && hasTokens && hasUser) {
        if (process.env.NODE_ENV === 'development') {
          console.warn('⚠️ [Register] isAuthenticated was false despite having tokens and user - forcing true');
        }
        useAuthStore.setState({ isAuthenticated: true });
      }

      // 5. ФИНАЛЬНАЯ ПРОВЕРКА: Убеждаемся, что состояние корректно перед навигацией
      const finalState = useAuthStore.getState();
      const finalIsAuthenticated = finalState.isAuthenticated || (finalState.user && finalState.accessToken);

      if (process.env.NODE_ENV === 'development') {
        console.log('✅ [Register] 3. Успешный ответ:', response.user);
      }

      if (response.success && response.user) {
        // Сохраняем токены и пользователя
        if (response.tokens?.accessToken && response.tokens?.refreshToken) {
          setTokens(response.tokens.accessToken, response.tokens.refreshToken);
        }

        const minimalUser = {
          id: response.user.id,
          username: response.user.username,
          email: response.user.email,
          displayName: response.user.displayName || response.user.username,
          avatarUrl: response.user.avatarUrl || null,
          rank: response.user.partyRank || response.user.rank || 'Рядовой',
          propagandaLevel: 0,
          achievements: [],
          stats: { posts: 0, following: 0, followers: 0 },
          ...response.user
        };
        setUser(minimalUser);

        // Показываем уведомление об успехе
        toast({
          title: 'Добро пожаловать в Партию!',
          description: 'Перенаправление в штаб...',
          variant: 'success',
        });

        // 💎 НАДЕЖНЫЙ РЕДИРЕКТ: Используем window.location.href как fallback
        // Навигация на главную страницу
        router.navigate('home');
        // Fallback: принудительный редирект через window.location
        setTimeout(() => {
          if (window.location.pathname !== '/home') {
            console.log('🔄 [RegisterForm] Fallback: принудительный редирект через window.location');
            window.location.href = '/home';
          }
        }, 200);
      } else {
        throw new Error(response.message || 'Регистрация не удалась');
      }

    } catch (error: any) {
      console.error('❌ [Register] Ошибка регистрации:', error.message);
      
      // Обработка ошибок валидации API
      if (error.message?.includes('уже существует')) {
        setError('username', { type: 'api', message: error.message });
      } else {
        toast({
          title: 'Ошибка',
          description: error.message || 'Регистрация не удалась',
          variant: 'destructive',
        });
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-black">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(220,38,38,0.1),transparent_70%)]" />
      <div className="absolute w-full h-full bg-[url('/noise.png')] opacity-5 pointer-events-none" />

      <Card className="w-full max-w-md p-8 relative z-10 bg-[#16181c] border-[#2f3336] shadow-[0_0_30px_rgba(220,38,38,0.1)]">
        <CardHeader className="pb-2">
          <div className="text-center">
            <div className="text-5xl mb-4 drop-shadow-[0_0_15px_rgba(220,38,38,0.8)]">☭</div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Вступление в Партию</h1>
            <p className="text-[#71767b] text-sm uppercase tracking-widest">USSR X Digital Platform</p>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-[#e7e9ea]">Имя пользователя</Label>
              <Input
                id="username"
                {...register('username', { required: 'Обязательно', minLength: { value: 3, message: 'Минимум 3 символа' } })}
                className="bg-black border-[#2f3336] text-white focus:border-[#c01530] focus:ring-1 focus:ring-[#c01530]"
                placeholder="comrade_ivan"
              />
              {errors.username && <p className="text-red-500 text-xs">{errors.username.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#e7e9ea]">Email</Label>
              <Input
                id="email"
                type="email"
                {...register('email', { required: 'Обязательно', pattern: { value: /^\S+@\S+$/i, message: 'Неверный формат' } })}
                className="bg-black border-[#2f3336] text-white focus:border-[#c01530]"
                placeholder="ivan@ussrx.su"
              />
               {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#e7e9ea]">Пароль</Label>
              <Input
                id="password"
                type="password"
                {...register('password')}
                className="bg-black border-[#2f3336] text-white focus:border-[#c01530]"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-[#e7e9ea]">Подтвердите пароль</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...register('confirmPassword')}
                className="bg-black border-[#2f3336] text-white focus:border-[#c01530]"
                placeholder="••••••••"
              />
              {errors.confirmPassword && <p className="text-red-500 text-xs">{errors.confirmPassword.message}</p>}
            </div>

            <Button
              type="submit"
              disabled={isLoading || isSubmitting}
              className="w-full bg-[#c01530] hover:bg-[#d41937] text-white font-bold py-6 text-lg mt-6 transition-all duration-200 hover:shadow-[0_0_20px_rgba(192,21,48,0.5)]"
            >
              {isLoading || isSubmitting ? 'Оформление документов...' : 'ВСТУПИТЬ В РЯДЫ'}
            </Button>
          </form>

          <div className="mt-8 text-center text-[#71767b]">
            Уже в партии?{' '}
            <button
              type="button"
              onClick={() => router.navigate('login')}
              className="text-[#c01530] hover:underline font-semibold cursor-pointer"
            >
              Войти в штаб
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}