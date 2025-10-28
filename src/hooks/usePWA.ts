/**
 * PWA Hook для USSR X
 * Управление Service Worker, установкой приложения и push уведомлениями
 */

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function usePWA() {
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    // Проверить standalone mode (уже установлено)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Регистрация Service Worker - только если поддерживается
    if ('serviceWorker' in navigator) {
      // Добавить небольшую задержку чтобы не блокировать initial render
      setTimeout(() => {
        registerServiceWorker();
      }, 1000);
    }

    // Обработчик beforeinstallprompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const event = e as BeforeInstallPromptEvent;
      setDeferredPrompt(event);
      setIsInstallable(true);
      
      console.log('[PWA] Install prompt available');
    };

    // Обработчик appinstalled
    const handleInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
      
      console.log('[PWA] App installed');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  /**
   * Регистрация Service Worker
   */
  const registerServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      console.log('[PWA] Service Worker registered:', registration.scope);
      setSwRegistration(registration);

      // Проверка обновлений каждые 60 секунд
      setInterval(() => {
        registration.update();
      }, 60000);

      // Обработчик обновлений SW
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // Новая версия доступна
              console.log('[PWA] New version available');
              
              // Можно показать toast с предложением обновить
              if (confirm('Доступна новая версия СССР X. Обновить?')) {
                newWorker.postMessage({ type: 'SKIP_WAITING' });
                window.location.reload();
              }
            }
          });
        }
      });

      // Обработчик контроля SW
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('[PWA] Controller changed');
      });

    } catch (error) {
      // Silent fail - PWA features won't be available but app continues to work
      // Only log in development, not in production
      // Don't throw error, just continue without PWA
    }
  };

  /**
   * Показать промпт установки
   */
  const promptInstall = async () => {
    if (!deferredPrompt) {
      console.log('[PWA] Install prompt not available');
      return false;
    }

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      console.log('[PWA] Install prompt outcome:', outcome);
      
      setDeferredPrompt(null);
      setIsInstallable(false);
      
      return outcome === 'accepted';
    } catch (error) {
      console.error('[PWA] Install prompt error:', error);
      return false;
    }
  };

  /**
   * Подписаться на push уведомления
   */
  const subscribeToPush = async () => {
    if (!swRegistration) {
      console.error('[PWA] Service Worker not registered');
      return null;
    }

    try {
      // Запросить разрешение
      const permission = await Notification.requestPermission();
      
      if (permission !== 'granted') {
        console.log('[PWA] Notification permission denied');
        return null;
      }

      // VAPID ключ (в production использовать настоящий)
      const vapidPublicKey = 'YOUR_VAPID_PUBLIC_KEY_HERE';
      
      const subscription = await swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
      });

      console.log('[PWA] Push subscription:', subscription);
      
      // Отправить подписку на сервер
      // await fetch('/api/push/subscribe', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(subscription)
      // });

      return subscription;
    } catch (error) {
      console.error('[PWA] Push subscription error:', error);
      return null;
    }
  };

  /**
   * Отписаться от push уведомлений
   */
  const unsubscribeFromPush = async () => {
    if (!swRegistration) return false;

    try {
      const subscription = await swRegistration.pushManager.getSubscription();
      
      if (subscription) {
        await subscription.unsubscribe();
        console.log('[PWA] Push unsubscribed');
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('[PWA] Push unsubscribe error:', error);
      return false;
    }
  };

  /**
   * Очистить кэш
   */
  const clearCache = async () => {
    if (!swRegistration) return false;

    try {
      swRegistration.active?.postMessage({ type: 'CLEAR_CACHE' });
      console.log('[PWA] Cache clear requested');
      return true;
    } catch (error) {
      console.error('[PWA] Cache clear error:', error);
      return false;
    }
  };

  return {
    isInstallable,
    isInstalled,
    promptInstall,
    subscribeToPush,
    unsubscribeFromPush,
    clearCache,
    swRegistration
  };
}

/**
 * Helper: Convert VAPID key
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}
