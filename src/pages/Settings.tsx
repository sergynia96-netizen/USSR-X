import { useState } from 'react';
import { User, Bell, Lock, Palette, Shield, Zap, LogOut } from 'lucide-react';
import type { User as UserType } from '../types';
import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../store/authStore';
import { router } from '../lib/router';

interface SettingsProps {
  currentUser: UserType;
}

export function Settings({ currentUser }: SettingsProps) {
  const [activeSection, setActiveSection] = useState<'account' | 'privacy' | 'notifications' | 'appearance' | 'advanced'>('account');

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/80 border-b border-gray-800">
        <div className="px-4 py-3">
          <h1 className="font-bold text-2xl">Настройки</h1>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar Navigation */}
        <div className="w-64 border-r border-gray-800 min-h-screen">
          <nav className="p-2">
            <SettingsNavItem
              icon={<User size={20} />}
              label="Аккаунт"
              active={activeSection === 'account'}
              onClick={() => setActiveSection('account')}
            />
            <SettingsNavItem
              icon={<Bell size={20} />}
              label="Уведомления"
              active={activeSection === 'notifications'}
              onClick={() => setActiveSection('notifications')}
            />
            <SettingsNavItem
              icon={<Lock size={20} />}
              label="Приватность"
              active={activeSection === 'privacy'}
              onClick={() => setActiveSection('privacy')}
            />
            <SettingsNavItem
              icon={<Palette size={20} />}
              label="Внешний вид"
              active={activeSection === 'appearance'}
              onClick={() => setActiveSection('appearance')}
            />
            <SettingsNavItem
              icon={<Zap size={20} />}
              label="Расширенные"
              active={activeSection === 'advanced'}
              onClick={() => setActiveSection('advanced')}
            />
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-8 max-w-3xl">
          {activeSection === 'account' && <AccountSettings user={currentUser} />}
          {activeSection === 'notifications' && <NotificationSettings />}
          {activeSection === 'privacy' && <PrivacySettings />}
          {activeSection === 'appearance' && <AppearanceSettings />}
          {activeSection === 'advanced' && <AdvancedSettings />}
        </div>
      </div>
    </div>
  );
}

function SettingsNavItem({ icon, label, active, onClick }: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
        active
          ? 'bg-red-600/20 text-red-500 font-semibold'
          : 'text-gray-400 hover:bg-gray-800/50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function AccountSettings({ user }: { user: UserType }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-bold text-2xl mb-2">Настройки аккаунта</h2>
        <p className="text-gray-500">Управление профилем и личными данными</p>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        <div className="p-6 space-y-6">
          <SettingItem
            label="Отображаемое имя"
            value={user.displayName}
            description="Ваше имя в профиле"
          />
          
          <SettingItem
            label="Имя пользователя"
            value={user.username}
            description="@username для упоминаний"
          />

          <SettingItem
            label="Партийный номер"
            value={user.partyNumber || 'Не установлен'}
            description="Уникальный номер товарища"
          />

          <SettingItem
            label="Ранг"
            value={user.partyRank || 'Рядовой'}
            description="Ваш партийный ранг"
          />

          <SettingItem
            label="Баллы"
            value={String(user.points || 0)}
            description="Накопленные баллы активности"
          />

          <SettingItem
            label="Уровень"
            value={String(user.level || 1)}
            description="Текущий уровень товарища"
          />
        </div>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h3 className="font-bold mb-2">Девиз товарища</h3>
        <textarea
          defaultValue={user.motto || ''}
          className="w-full bg-gray-800 rounded-xl p-3 outline-none focus:ring-2 focus:ring-red-600/50 resize-none"
          rows={3}
          placeholder="Введите ваш девиз..."
        />
        <button className="btn-primary mt-3 text-sm">
          Сохранить
        </button>
      </div>
    </div>
  );
}

function NotificationSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-bold text-2xl mb-2">Уведомления</h2>
        <p className="text-gray-500">Настройте, какие уведомления вы хотите получать</p>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 divide-y divide-gray-800">
        <ToggleSetting
          label="Лайки"
          description="Получать уведомления о лайках на ваших постах"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Комментарии"
          description="Уведомления о новых комментариях"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Репосты"
          description="Уведомления о репостах ваших постов"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Новые подписчики"
          description="Уведомления о новых подписчиках"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Упоминания"
          description="Когда вас упоминают в постах"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Сообщения"
          description="Уведомления о новых личных сообщениях"
          defaultChecked={true}
        />
      </div>
    </div>
  );
}

function PrivacySettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-bold text-2xl mb-2">Приватность и безопасность</h2>
        <p className="text-gray-500">Управление видимостью и безопасностью</p>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 divide-y divide-gray-800">
        <ToggleSetting
          label="Приватный профиль"
          description="Только подписчики видят ваши посты"
          defaultChecked={false}
        />
        <ToggleSetting
          label="Защита постов"
          description="Требовать подтверждение для подписки"
          defaultChecked={false}
        />
        <ToggleSetting
          label="Показывать статус онлайн"
          description="Другие пользователи видят, когда вы онлайн"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Разрешить упоминания"
          description="Кто может упоминать вас в постах"
          defaultChecked={true}
        />
      </div>
    </div>
  );
}

function AppearanceSettings() {
  const { neonMode, toggleNeonMode } = useStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-bold text-2xl mb-2">Внешний вид</h2>
        <p className="text-gray-500">Настройте интерфейс под себя</p>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 space-y-6">
        <div>
          <h3 className="font-bold mb-3">Тема</h3>
          <div className="grid grid-cols-3 gap-3">
            <ThemeOption label="Тёмная" active={true} />
            <ThemeOption label="Неон" active={false} />
            <ThemeOption label="Авто" active={false} />
          </div>
        </div>

        {/* Neon Mode Toggle */}
        <div className="border-t border-gray-800 pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className={`text-2xl transition-all hammer-sickle ${neonMode ? 'text-red-500 neon-icon' : 'text-gray-500'}`}>☭</span>
              <div>
                <h3 className="font-bold">Неоновый режим</h3>
                <p className="text-sm text-gray-500">Включить все неоновые эффекты</p>
              </div>
            </div>
            <label className="relative inline-block w-14 h-7">
              <input
                type="checkbox"
                checked={neonMode}
                onChange={() => toggleNeonMode()}
                className="sr-only peer"
              />
              <div className={`w-full h-full rounded-full transition-all cursor-pointer ${
                neonMode 
                  ? 'bg-gradient-to-r from-red-600 to-yellow-600 neon-glow-red' 
                  : 'bg-gray-700'
              }`}>
                <div className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform shadow-lg ${
                  neonMode ? 'translate-x-7' : 'translate-x-0'
                }`} />
              </div>
            </label>
          </div>
        </div>

        <div>
          <h3 className="font-bold mb-3">Неоновые эффекты</h3>
          <div className="space-y-3">
            <ToggleSetting
              label="Свечение границ"
              description="Анимированное свечение у элементов"
              defaultChecked={true}
              compact
            />
            <ToggleSetting
              label="Ретро-эффект"
              description="Эффект старой кинохроники"
              defaultChecked={true}
              compact
            />
            <ToggleSetting
              label="Пульсация звёзд"
              description="Анимация советских звёзд"
              defaultChecked={true}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AdvancedSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-bold text-2xl mb-2">Расширенные настройки</h2>
        <p className="text-gray-500">Дополнительные опции для продвинутых пользователей</p>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 divide-y divide-gray-800">
        <ToggleSetting
          label="Real-time обновления"
          description="WebSocket подключение для мгновенных обновлений"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Аналитика"
          description="Отслеживание просмотров и вовлечённости"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Infinite Scroll"
          description="Бесконечная прокрутка ленты"
          defaultChecked={true}
        />
        <ToggleSetting
          label="Предзагрузка медиа"
          description="Загружать изображения заранее"
          defaultChecked={false}
        />
      </div>

      <div className="bg-red-950/30 border border-red-900/50 rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <Shield className="text-red-500 flex-shrink-0" size={24} />
          <div>
            <h3 className="font-bold text-red-400 mb-1">Опасная зона</h3>
            <p className="text-sm text-gray-400 mb-4">
              Необратимые действия с вашим аккаунтом
            </p>
            <button className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-full font-semibold text-sm transition-colors">
              Удалить аккаунт
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 mt-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <LogOut className="text-gray-400 flex-shrink-0" size={20} />
            <div className="flex-1">
              <h3 className="font-bold mb-1 text-white">Выйти из аккаунта</h3>
              <p className="text-sm text-gray-500">
                Завершить текущую сессию
              </p>
            </div>
          </div>
          <div className="flex-shrink-0">
            <LogoutButton />
          </div>
        </div>
      </div>
    </div>
  );
}

function LogoutButton() {
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    if (confirm('Вы уверены, что хотите выйти из аккаунта?')) {
      // logout() уже выполняет полную очистку:
      // - Очищает Zustand состояние
      // - Удаляет localStorage
      // - Отключает WebSocket
      // - Перенаправляет на landing
      // НЕ нужен window.location.reload() - это нарушает SPA навигацию
      logout();
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-full font-semibold text-sm transition-colors flex items-center gap-2 text-white whitespace-nowrap"
    >
      <LogOut size={16} />
      <span>Выйти</span>
    </button>
  );
}

function SettingItem({ label, value, description }: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="font-semibold">{label}</label>
        <span className="text-gray-400">{value}</span>
      </div>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
}

function ToggleSetting({ label, description, defaultChecked, compact }: {
  label: string;
  description: string;
  defaultChecked: boolean;
  compact?: boolean;
}) {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <div className={compact ? 'flex items-center justify-between' : 'p-6'}>
      <div className={compact ? 'flex-1' : ''}>
        <h4 className="font-semibold mb-1">{label}</h4>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <label className={`relative inline-block w-12 h-6 ${compact ? 'ml-4' : 'mt-3'}`}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-full h-full bg-gray-700 rounded-full peer-checked:bg-red-600 transition-colors cursor-pointer">
          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-0'
          }`} />
        </div>
      </label>
    </div>
  );
}

function ThemeOption({ label, active }: { label: string; active: boolean }) {
  return (
    <button
      className={`p-4 rounded-xl border-2 transition-all ${
        active
          ? 'border-red-600 bg-red-600/20'
          : 'border-gray-800 bg-gray-800/50 hover:border-gray-700'
      }`}
    >
      <div className="font-semibold text-sm">{label}</div>
    </button>
  );
}
