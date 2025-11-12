// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Toast Hook                                                     ║
// ║              Использует sonner для уведомлений                              ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { toast as sonnerToast } from 'sonner';

export interface ToastOptions {
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
  duration?: number;
}

export function useToast() {
  const toast = (options: ToastOptions) => {
    const { title, description, variant = 'default', duration = 4000 } = options;

    if (variant === 'destructive') {
      sonnerToast.error(title || 'Ошибка', {
        description,
        duration,
      });
    } else if (variant === 'success') {
      sonnerToast.success(title || 'Успешно', {
        description,
        duration,
      });
    } else {
      sonnerToast(title || 'Уведомление', {
        description,
        duration,
      });
    }
  };

  return { toast };
}

