// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Global Error Boundary                                          ║
// ║              Глобальная граница обработки ошибок                            ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { router } from '@/lib/router';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Глобальная граница обработки ошибок React
 * Перехватывает все ошибки в дочерних компонентах и показывает тематический экран ошибки
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Обновляем состояние для отображения fallback UI
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Логируем ошибку в консоль для отладки (только в development)
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ [ErrorBoundary] Caught error:', error);
      console.error('❌ [ErrorBoundary] Error info:', errorInfo);
    }

    // Обновляем состояние с информацией об ошибке
    this.setState({
      error,
      errorInfo,
    });

    // TODO: Отправка ошибки в систему мониторинга (Sentry, LogRocket и т.д.)
    // if (import.meta.env.PROD) {
    //   reportErrorToService(error, errorInfo);
    // }
  }

  handleReset = () => {
    // Сбрасываем состояние ошибки
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });

    // Перенаправляем на главную страницу
    router.navigate('home');
  };

  handleGoHome = () => {
    // Просто перенаправляем на главную без сброса ошибки
    router.navigate('home');
  };

  render() {
    if (this.state.hasError) {
      // Если есть кастомный fallback, используем его
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Иначе показываем тематический экран ошибки
      return (
        <div className="min-h-screen flex items-center justify-center bg-black text-white">
          <div className="text-center max-w-2xl mx-auto px-4">
            {/* Иконка ошибки */}
            <div className="text-8xl mb-6 animate-pulse">⚠️</div>
            
            {/* Заголовок */}
            <h1 className="text-4xl font-bold mb-4 text-red-500">
              СИСТЕМНАЯ НЕИСПРАВНОСТЬ
            </h1>
            
            {/* Описание */}
            <p className="text-xl mb-6 text-gray-300">
              Произошла критическая ошибка в работе системы
            </p>
            
            {/* Детали ошибки (только в development) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-gray-900 border border-red-500 rounded-lg p-4 mb-6 text-left">
                <p className="text-red-400 font-mono text-sm mb-2">
                  {this.state.error.toString()}
                </p>
                {this.state.errorInfo && (
                  <details className="text-xs text-gray-400">
                    <summary className="cursor-pointer mb-2">Stack trace</summary>
                    <pre className="overflow-auto max-h-48">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            )}
            
            {/* Действия */}
            <div className="flex gap-4 justify-center">
              <button
                onClick={this.handleReset}
                className="px-6 py-3 bg-[#c01530] hover:bg-[#d41937] text-white font-bold rounded-lg transition-all duration-200 hover:shadow-[0_0_20px_rgba(192,21,48,0.5)]"
              >
                ПЕРЕЗАПУСТИТЬ СИСТЕМУ
              </button>
              <button
                onClick={this.handleGoHome}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg transition-all duration-200"
              >
                НА ГЛАВНУЮ
              </button>
            </div>
            
            {/* Дополнительная информация */}
            <p className="text-sm text-gray-500 mt-8">
              Если проблема сохраняется, обратитесь в техническую поддержку
            </p>
          </div>
        </div>
      );
    }

    // Если ошибки нет, рендерим дочерние компоненты как обычно
    return this.props.children;
  }
}

export default ErrorBoundary;

