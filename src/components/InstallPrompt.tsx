/**
 * Install Prompt Component
 * Предложение установить СССР X как PWA приложение
 */

import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Zap, Bell, Plug, Hammer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePWA } from '../hooks/usePWA';

export function InstallPrompt() {
  const { isInstallable, isInstalled, promptInstall } = usePWA();
  const [isDismissed, setIsDismissed] = useState(false);
  const [isPWASupported, setIsPWASupported] = useState(true);

  // Check if PWA is supported in this environment
  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      setIsPWASupported(false);
    }
  }, []);

  const handleInstall = async () => {
    const accepted = await promptInstall();
    if (accepted) {
      setIsDismissed(true);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    // Сохранить в localStorage чтобы не показывать снова
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  // Не показывать если PWA не поддерживается, уже установлено или отклонено
  if (!isPWASupported || isInstalled || isDismissed || !isInstallable) {
    return null;
  }

  // Проверить не отклонял ли пользователь недавно (последние 7 дней)
  const dismissedTime = localStorage.getItem('pwa-install-dismissed');
  if (dismissedTime) {
    const daysSince = (Date.now() - parseInt(dismissedTime)) / (1000 * 60 * 60 * 24);
    if (daysSince < 7) {
      return null;
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="fixed bottom-20 left-4 right-4 md:left-auto md:right-8 md:w-96 z-50"
      >
        <div className="bg-gradient-to-br from-red-950 to-gray-900 rounded-2xl p-6 border-2 border-red-500/50 shadow-2xl backdrop-blur-xl">
          {/* Close Button */}
          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 p-1.5 hover:bg-white/10 rounded-full transition-colors"
          >
            <X size={16} />
          </button>

          {/* Content */}
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-800 rounded-xl flex items-center justify-center flex-shrink-0 neon-glow-red">
              <Hammer className="w-7 h-7 text-white neon-icon-active" />
            </div>
            
            <div className="flex-1">
              <h3 className="font-bold mb-1">Установите СССР X</h3>
              <p className="text-sm text-gray-400">
                Получите опыт приложения с быстрым доступом и offline режимом
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-2 mb-4">
            <Feature Icon={Zap} text="Мгновенная загрузка" />
            <Feature Icon={Smartphone} text="Работает как приложение" />
            <Feature Icon={Plug} text="Offline доступ" />
            <Feature Icon={Bell} text="Push уведомления" />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleInstall}
              className="flex-1 btn-primary py-3 flex items-center justify-center gap-2"
            >
              <Download size={18} />
              Установить
            </button>
            <button
              onClick={handleDismiss}
              className="px-4 py-3 border border-gray-700 rounded-full hover:bg-gray-800 transition-colors text-sm"
            >
              Позже
            </button>
          </div>

          {/* Device hint */}
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
            <Smartphone size={14} />
            <span>Работает на всех устройствах</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function Feature({ Icon, text }: { Icon: React.ComponentType<{ className?: string }>; text: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Icon className="w-5 h-5 text-red-400 neon-icon" />
      <span className="text-gray-300">{text}</span>
    </div>
  );
}
