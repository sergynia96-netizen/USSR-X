// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              API Client с автоматической аутентификацией                   ║
// ║              Auto-refresh tokens, interceptors                             ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { useAuthStore } from '@/store/authStore';
import { router } from '@/lib/router';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * API Client с автоматической аутентификацией
 */
class AuthApiClient {
  private baseURL: string;
  private isRefreshing = false; // 💎 Промпт 1.7: Переменная для отслеживания запроса на обновление
  private failedQueue: Array<{ resolve: (value?: any) => void; reject: (error?: any) => void }> = []; // 💎 Промпт 1.7: Очередь запросов во время refresh

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  // 💎 Промпт 1.7: Обработка очереди запросов
  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach(prom => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });
    this.failedQueue = [];
  }

  /**
   * Плавный выход при истечении сессии
   * Очищает состояние аутентификации и перенаправляет на страницу входа
   * Использует унифицированный роутер вместо hard redirect
   * ПРИМЕЧАНИЕ: logout() уже выполняет полную очистку и навигацию на 'landing',
   * но для истекшей сессии логичнее перенаправить на 'login'
   */
  private handleSessionExpired(): void {
    const { logout } = useAuthStore.getState();
    
    // 1. Очищаем состояние аутентификации (logout() очистит все, включая localStorage и WebSocket)
    logout();
    
        // 2. Перенаправляем на страницу входа (переопределяем навигацию из logout)
        // Для истекшей сессии логичнее показать страницу входа, а не landing
        if (process.env.NODE_ENV === 'development') {
          console.log('🚪 [Auth] Session expired - redirecting to login');
        }
        router.navigate('login');
  }

  /**
   * Выполнение запроса с автоматическим добавлением токена
   */
  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const { accessToken, refreshToken, setTokens, logout, user } = useAuthStore.getState();

    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> || {}),
    };

    const body = options.body;
    if (!(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    // === ОТЛАДКА АВТОРИЗАЦИИ ===
    // 1. Стандартный токен
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
      if (process.env.NODE_ENV === 'development') {
        console.log('🔑 [Auth Client] AccessToken установлен в Authorization header');
      }
    } else {
      if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️ [Auth Client] AccessToken отсутствует!');
      }
    }

    // 2. Dev Bypass (если мы на localhost)
    const isLocal = this.baseURL.includes('localhost') || window.location.hostname.includes('localhost');
    if (isLocal && user?.id) {
        headers['x-user-id'] = user.id;
        if (process.env.NODE_ENV === 'development') {
          console.log('🔧 [Auth Client] Dev bypass: x-user-id установлен:', user.id);
        }
    }

    // Логирование для всех запросов в development режиме
    if (process.env.NODE_ENV === 'development') {
        console.log('🕵️ [Auth Debug] Requesting:', endpoint);
        console.log('🕵️ [Auth Debug] User ID:', user?.id || 'none');
        console.log('🕵️ [Auth Debug] Access Token exists:', !!accessToken);
        console.log('🕵️ [Auth Debug] Has Authorization header:', !!headers['Authorization']);
        // НЕ логируем сам токен - это безопасность!
    }

    let response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include', // КРИТИЧНО: Для поддержки httpOnly cookies
    });

    // 💎 Промпт 1.7: Cookie-based refresh token (refreshToken в httpOnly cookie)
    if (
      response.status === 401 &&
      !endpoint.includes('/auth/refresh')
    ) {
      if (this.isRefreshing) {
        // Если уже обновляем, ставим запрос в очередь
        return new Promise((resolve, reject) => {
          this.failedQueue.push({ resolve, reject });
        }).then(() => {
          return this.request<T>(endpoint, options);
        });
      }

      this.isRefreshing = true;

      try {
        if (process.env.NODE_ENV === 'development') {
          console.log('🔄 [API Client] Токен истек. Обновление...');
        }
        
        // 💎 Вызываем /refresh (Промпт 1.6) - refreshToken в httpOnly cookie
        const refreshResponse = await fetch(`${this.baseURL}/api/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include', // КРИТИЧНО: Для поддержки httpOnly cookies
        });

        if (refreshResponse.ok) {
          // 💎 КРИТИЧНО: Получаем новый accessToken из ответа и обновляем в store
          const refreshData = await refreshResponse.json();
          if (refreshData.accessToken) {
            const { setTokens } = useAuthStore.getState();
            const currentState = useAuthStore.getState();
            // Обновляем только accessToken, refreshToken остается в cookie
            setTokens(refreshData.accessToken, currentState.refreshToken || '');
            
            if (process.env.NODE_ENV === 'development') {
              console.log('✅ [API Client] Токен обновлен в store:', refreshData.accessToken.substring(0, 20) + '...');
            }
            
            // 💎 КРИТИЧНО: Создаем НОВЫЙ объект headers с обновленным токеном
            const newHeaders = {
              ...headers,
              'Authorization': `Bearer ${refreshData.accessToken}`
            };
            
            if (process.env.NODE_ENV === 'development') {
              console.log('🔑 [API Client] Новый Authorization header установлен для повторного запроса');
            }
            
            this.processQueue(null);
            
            // 💎 Повторяем оригинальный запрос (который упал) с НОВЫМ headers
            response = await fetch(`${this.baseURL}${endpoint}`, {
              ...options,
              headers: newHeaders, // 👈 Используем НОВЫЙ headers с обновленным токеном
              credentials: 'include',
            });
          } else {
            if (process.env.NODE_ENV === 'development') {
              console.warn('⚠️ [API Client] Refresh response не содержит accessToken');
            }
            this.processQueue(new Error('No accessToken in refresh response'));
            throw new Error('Refresh failed: no accessToken in response');
          }
        } else {
          // 💎 Ошибка обновления (Refresh token истек)
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ [API Client] Не удалось обновить токен. Logout.');
          }
          this.processQueue(new Error('Refresh failed'));
          
          // 💎 Выполняем полный Logout (Промпт 1.5)
          this.handleSessionExpired();
          throw new Error('Session expired');
        }
      } catch (refreshError) {
        // Если ошибка при попытке refresh - также выполняем плавный выход
        if (refreshError instanceof Error && refreshError.message !== 'Session expired' && process.env.NODE_ENV === 'development') {
          console.error('❌ [API Client] Refresh error:', refreshError.message);
        }
        this.processQueue(refreshError);
        this.handleSessionExpired();
        throw refreshError;
      } finally {
        this.isRefreshing = false;
      }
    }

    if (!response.ok) {
      // 💎 КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Гарантированное извлечение message из различных структур ответа
      let errorMessage = `HTTP ${response.status}`;
      let errorDetails: any = null;
      let errorStatus = response.status;
      
      try {
        // Пытаемся получить JSON ответ
        const errorData = await response.json();
        errorDetails = errorData;
        
        // 💎 ПРИОРИТЕТ ИЗВЛЕЧЕНИЯ СООБЩЕНИЯ (для структур { success: false, ... }):
        // 1. errorData.message (основной приоритет - от Joi и наших кастомных ошибок)
        // 2. errorData.data?.message (структура { success: false, data: { message: '...' } })
        // 3. errorData.error (альтернативный формат)
        // 4. errorData.details[0] (если есть массив деталей)
        // 5. errorData.errors[0] (если есть массив errors)
        // 6. Статус код как запасной вариант
        
        if (errorData.message) {
          // Структура 1: { message: '...' } или { success: false, message: '...' }
          errorMessage = errorData.message;
        } else if (errorData.data && errorData.data.message) {
          // Структура 2: { success: false, data: { message: '...' } }
          errorMessage = errorData.data.message;
        } else if (errorData.error) {
          // Структура 3: { error: '...' }
          errorMessage = errorData.error;
        } else if (errorData.details && Array.isArray(errorData.details) && errorData.details.length > 0) {
          // Структура 4: { details: ['...'] }
          errorMessage = typeof errorData.details[0] === 'string' 
            ? errorData.details[0] 
            : errorData.details[0].message || errorMessage;
        } else if (errorData.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
          // Структура 5: { errors: ['...'] }
          errorMessage = typeof errorData.errors[0] === 'string'
            ? errorData.errors[0]
            : errorData.errors[0].message || errorMessage;
        }
        
        // 💎 ДЕТАЛЬНОЕ ЛОГИРОВАНИЕ: Логируем полный ответ сервера
        console.error('❌ [AuthClient] Ошибка API:');
        console.error(`   [Error] Статус: ${errorStatus} ${response.statusText}`);
        console.error(`   [Error] Извлеченное сообщение: ${errorMessage}`);
        console.error(`   [Error] Полный ответ сервера:`, errorData);
        
        // Логируем детали валидации если есть
        if (errorData.details && Array.isArray(errorData.details)) {
          console.error(`   [Error] Детали валидации (${errorData.details.length} ошибок):`, errorData.details);
        }
        if (errorData.received) {
          console.error(`   [Error] Полученные данные:`, errorData.received);
        }
        if (errorData.code) {
          console.error(`   [Error] Код ошибки: ${errorData.code}`);
        }
        if (errorData.success !== undefined) {
          console.error(`   [Error] Success флаг: ${errorData.success}`);
        }
      } catch (e) {
        // Если не удалось распарсить JSON, пробуем текст
        const errorText = await response.text().catch(() => '');
        if (errorText) {
          try {
            const parsed = JSON.parse(errorText);
            // Применяем тот же приоритет извлечения
            errorMessage = parsed.message || parsed.data?.message || parsed.error || errorMessage;
            errorDetails = parsed;
          } catch {
            // Если это не JSON, используем текст как сообщение
            errorMessage = errorText || errorMessage;
          }
        }
        
        console.error('❌ [AuthClient] Не удалось распарсить JSON ответ:');
        console.error(`   [Error] Статус: ${errorStatus}`);
        console.error(`   [Error] Текст ответа: ${errorText.substring(0, 200)}`);
        console.error(`   [Error] Используемое сообщение: ${errorMessage}`);
      }
      
      // Логируем только ошибки (без чувствительных данных)
      if (process.env.NODE_ENV === 'development') {
        console.error(`❌ [AuthClient] Запрос провалился: ${errorMessage} (Status: ${errorStatus})`);
        console.error(`   [Error] Endpoint: ${endpoint}`);
        console.error(`   [Error] Method: ${options.method || 'GET'}`);
      }
      
      // 💎 Пробрасываем ошибку с гарантированно извлеченным сообщением
      const error = new Error(errorMessage);
      (error as any).status = errorStatus;
      (error as any).details = errorDetails;
      throw error;
    }

    if (response.status === 204) return {} as T;
    return response.json();
  }

  async get<T>(endpoint: string, options?: { params?: Record<string, any> }): Promise<T> {
    let url = endpoint;
    if (options?.params) {
      const searchParams = new URLSearchParams();
      Object.entries(options.params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }
    return this.request<T>(url, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const body = data instanceof FormData ? data : (data ? JSON.stringify(data) : undefined);
    return this.request<T>(endpoint, { method: 'POST', body });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'PUT', body: data ? JSON.stringify(data) : undefined });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined });
  }
}

export const apiClient = new AuthApiClient(API_URL);