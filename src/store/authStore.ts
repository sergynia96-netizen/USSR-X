// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Authentication Store (Zustand)                                ║
// ║              Управление состоянием аутентификации                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { initWebSocket, disconnectWebSocket } from '@/lib/websocketClient';
import { router } from '@/lib/router';

interface User {
  id: string; // UUID
  username: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  rank: string;
  propagandaLevel: number;
  achievements: string[];
  stats: {
    posts: number;
    following: number;
    followers: number;
  };
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  _hasHydrated: boolean; // Флаг завершения гидратации из localStorage
  isInitialized: boolean; // Промпт 1.9: Флаг завершения первичной проверки аутентификации

  // Actions
  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  setHasHydrated: (state: boolean) => void;
  checkAuthStatus: () => Promise<void>; // Промпт 1.9
  isInitialized: boolean; // Промпт 1.9
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      _hasHydrated: false,
      isInitialized: false, // Промпт 1.9

      setUser: (user) => {
        set({
          user,
          isAuthenticated: true
        });
        
        // 💎 Промпт 8.6: ЗАПУСКАЕМ WEBSOCKET при установке пользователя
        if (user) {
          initWebSocket();
        }
      },

      setTokens: (accessToken, refreshToken) => {
        set((state) => ({
          accessToken,
          refreshToken,
          // Устанавливаем isAuthenticated: true если есть токены
          isAuthenticated: !!(accessToken && refreshToken) || state.isAuthenticated
        }));
        
        // 💎 Промпт 8.6: ЗАПУСКАЕМ WEBSOCKET при установке токенов (если есть пользователь)
        const state = useAuthStore.getState();
        if (accessToken && state.user) {
          initWebSocket();
        }
      },

      logout: async () => {
        // ╔════════════════════════════════════════════════════════════════════════════╗
        // ║              ПОЛНАЯ ОЧИСТКА ПРИ ВЫХОДЕ - "SCORCHED EARTH"                   ║
        // ║              Удаляем все следы текущей сессии                              ║
        // ║              Промпт 1.5: Вызываем API для очистки httpOnly cookies          ║
        // ╚════════════════════════════════════════════════════════════════════════════╝
        
        if (process.env.NODE_ENV === 'development') {
          console.log('🚪 [Logout] Starting session cleanup...');
        }
        
        // 💎 Промпт 1.5: Вызываем API для очистки httpOnly cookies
        try {
          const { apiClient } = await import('../lib/api/auth-client');
          await apiClient.post('/api/auth/logout');
        } catch (error) {
          // Игнорируем ошибки API при выходе - все равно очищаем state
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ [Logout] Ошибка API при выходе (игнорируем):', error);
          }
        }
        
        // 1. Очищаем Zustand состояние
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
          // НЕ трогаем _hasHydrated - он управляется только через onRehydrateStorage
        });
        
        // 2. Удаляем данные из localStorage (критично для предотвращения автоматического входа)
        try {
          localStorage.removeItem('ussrx-auth-storage');
        } catch (error) {
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ [Logout] Error clearing localStorage:', error);
          }
        }
        
        // 3. 💎 Промпт 8.6: Разрываем WebSocket подключение
        try {
          disconnectWebSocket();
        } catch (error) {
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ [Logout] Error disconnecting WebSocket:', error);
          }
        }
        
        // 4. Перенаправляем на landing через унифицированный роутер
        // App.tsx guard также обработает это, но лучше сделать явно здесь
        try {
          router.navigate('landing');
        } catch (error) {
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ [Logout] Navigation error:', error);
          }
        }
      },

      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null
      })),

      setHasHydrated: (state) => set({
        _hasHydrated: state
      }),

      // 💎 Промпт 1.9: Проверка статуса аутентификации при загрузке приложения
      checkAuthStatus: async () => {
        set({ isLoading: true });
        
        try {
          // Проверяем наличие токенов в cookies через /api/auth/me
          const { apiClient } = await import('../lib/api/auth-client');
          const response = await apiClient.get<{
            success: boolean;
            user?: User;
          }>('/api/auth/me');
          
          if (response.success && response.user) {
            console.log('✅ [AuthStore] Пользователь аутентифицирован:', response.user.username);
            set({
              user: response.user,
              isAuthenticated: true,
              isInitialized: true,
              isLoading: false
            });
          } else {
            // Нет активной сессии
            set({
              user: null,
              isAuthenticated: false,
              isInitialized: true,
              isLoading: false
            });
          }
        } catch (error) {
          // Ошибка означает, что пользователь не аутентифицирован
          console.log('ℹ️ [AuthStore] Пользователь не аутентифицирован');
          set({
            user: null,
            isAuthenticated: false,
            isInitialized: true,
            isLoading: false
          });
        }
      },
    }),
    {
      name: 'ussrx-auth-storage', // Уникальное имя для избежания конфликтов
      partialize: (state) => ({
        // КРИТИЧНО: Сохраняем все поля, необходимые для восстановления состояния
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        // НЕ сохраняем _hasHydrated - он должен быть false при каждой загрузке
      }),
      onRehydrateStorage: () => (state, error) => {
        // ╔════════════════════════════════════════════════════════════════════════════╗
        // ║              ЕДИНСТВЕННОЕ МЕСТО УСТАНОВКИ ФЛАГА ГИДРАТАЦИИ                 ║
        // ║              Этот callback - единственный источник истины                ║
        // ╚════════════════════════════════════════════════════════════════════════════╝
        
        if (error) {
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ [AuthStore] Hydration error:', error);
          }
          // КРИТИЧНО: Устанавливаем флаг даже при ошибке, чтобы не блокировать приложение
          // Это единственное место, где мы устанавливаем флаг при ошибке
          useAuthStore.getState().setHasHydrated(true);
          return;
        }
        
        // После успешной гидратации восстанавливаем состояние
        if (state) {
          // Восстанавливаем isAuthenticated на основе наличия токенов и пользователя
          const hasTokens = !!(state.accessToken || state.refreshToken);
          const hasUser = !!state.user;
          
          if (hasTokens && hasUser) {
            state.isAuthenticated = true;
          }
          
          // КРИТИЧНО: Устанавливаем флаг гидратации СИНХРОННО
          // Это гарантирует, что компоненты получат правильное состояние немедленно
          state._hasHydrated = true;
          state.setHasHydrated(true);
          
          if (process.env.NODE_ENV === 'development') {
            console.log('✅ [AuthStore] Hydrated:', {
              hasUser: !!state.user,
              hasTokens: hasTokens,
              isAuthenticated: state.isAuthenticated
            });
          }
        } else {
          // Если state null (нет сохраненных данных), все равно устанавливаем флаг
          // Это означает, что гидратация завершена (просто нет данных для восстановления)
          useAuthStore.getState().setHasHydrated(true);
          if (process.env.NODE_ENV === 'development') {
            console.log('✅ [AuthStore] Hydrated: no saved data');
          }
        }
      },
    }
  )
);

