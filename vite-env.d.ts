// Русский: Подключение типов Vite для корректной работы импортов окружения
/// <reference types="vite/client" />

// Русский: Описание интерфейса переменных окружения, доступных в ImportMetaEnv
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_WEBSOCKET_URL: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_ANALYTICS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Русский: Подключение React JSX типов для автоматической трансформации JSX
/// <reference types="react/jsx-runtime" />





