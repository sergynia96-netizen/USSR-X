import { useState, useEffect } from 'react';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, Loader2, Calendar, MapPin, Check } from 'lucide-react';
import { SovietButton } from '../components/ui/SovietButton';
import { SovietInput } from '../components/ui/SovietInput';
import { Checkbox } from '../components/ui/checkbox';
import { useAuthStore } from '../store/authStore';
import { router } from '../lib/router';
import { apiClient } from '../lib/api/auth-client';

interface RegisterProps {
  onRegister: () => void;
  onSwitchToLogin: () => void;
}

type RegistrationStep = 1 | 2 | 3 | 4;

export function Register({ onRegister, onSwitchToLogin }: RegisterProps) {
  const [step, setStep] = useState<RegistrationStep>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  
  const setUser = useAuthStore((state) => state.setUser);
  const setTokens = useAuthStore((state) => state.setTokens);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Редирект если уже авторизован
  useEffect(() => {
    if (isAuthenticated) {
      console.log('✅ [Register] Пользователь уже авторизован, редирект на главную');
      router.navigate('home');
    }
  }, [isAuthenticated]);

  // Step 1: Email & Password
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Step 2: Profile Information
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [patronymic, setPatronymic] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [location, setLocation] = useState('');

  // Step 3: Interests
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  // Step 4: Follow Suggestions (handled in component)

  const interests = [
    { id: 'history', label: 'История СССР', icon: '📚' },
    { id: 'culture', label: 'Культура', icon: '🎭' },
    { id: 'art', label: 'Искусство', icon: '🎨' },
    { id: 'cinema', label: 'Кино', icon: '🎬' },
    { id: 'music', label: 'Музыка', icon: '🎵' },
    { id: 'space', label: 'Космос', icon: '🚀' },
    { id: 'technology', label: 'Технологии', icon: '⚙️' },
    { id: 'sport', label: 'Спорт', icon: '⚽' },
    { id: 'science', label: 'Наука', icon: '🔬' },
    { id: 'literature', label: 'Литература', icon: '📖' },
    { id: 'architecture', label: 'Архитектура', icon: '🏛️' },
    { id: 'propaganda', label: 'Агитация', icon: '📣' },
  ];

  const toggleInterest = (id: string) => {
    setSelectedInterests(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleNextStep = () => {
    if (step === 1) {
      // Валидация username
      if (!username || username.trim().length < 3) {
        alert('Имя пользователя должно быть минимум 3 символа');
        return;
      }
      if (!/^[a-zA-Z0-9]+$/.test(username)) {
        alert('Имя пользователя может содержать только буквы и цифры');
        return;
      }
      if (username.length > 30) {
        alert('Имя пользователя не может быть длиннее 30 символов');
        return;
      }
      // Валидация пароля
      if (password !== confirmPassword) {
        alert('Пароли не совпадают');
        return;
      }
      if (password.length < 8) {
        alert('Пароль должен быть минимум 8 символов');
        return;
      }
      if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
        alert('Пароль должен содержать заглавные, строчные буквы и цифры');
        return;
      }
      if (!agreeTerms) {
        alert('Необходимо согласиться с условиями');
        return;
      }
    }
    if (step === 3 && selectedInterests.length < 3) {
      alert('Выберите минимум 3 интереса');
      return;
    }

    if (step < 4) {
      setStep((step + 1) as RegistrationStep);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    setApiError(null);
    
    try {
      // Генерируем username если не указан
      const finalUsername = username.trim() || email.split('@')[0] || `user_${Date.now()}`;
      const displayNameValue = `${firstName} ${lastName}`.trim() || finalUsername;

      // 💎 КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем что password существует и является строкой
      if (!password || typeof password !== 'string' || password.trim().length === 0) {
        throw new Error('Пароль обязателен для регистрации');
      }

      // 💎 КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Формируем объект данных для отправки
      // ГАРАНТИРУЕМ что password - это строка, а не объект с hasPassword
      const apiData = {
        username: finalUsername,
        email: email.trim(),
        password: String(password), // 💎 ПРИВОДИМ К СТРОКЕ для гарантии
        displayName: displayNameValue || undefined, // Опциональное поле
      };

      // 💎 ПРОВЕРКА: Логируем что отправляем (без пароля для безопасности)
      console.log('🚀 [Register] 1. Данные из формы (react-hook-form):', {
        username: apiData.username,
        email: apiData.email,
        displayName: apiData.displayName,
        passwordType: typeof apiData.password,
        passwordLength: apiData.password?.length || 0,
        passwordIsString: typeof apiData.password === 'string'
      });

      // 💎 ПРОВЕРКА 2: Логируем полный объект (только в development, без реального пароля)
      if (process.env.NODE_ENV === 'development') {
        console.log('🚀 [Register] 2. Отправка в API (apiData):', {
          ...apiData,
          password: apiData.password ? `[${apiData.password.length} символов, тип: ${typeof apiData.password}]` : 'ОТСУТСТВУЕТ'
        });
      }

      // Используем apiClient вместо fetch
      const response = await apiClient.post<{
        success: boolean;
        user: any;
        tokens: { accessToken: string; refreshToken: string };
        message?: string;
      }>('/api/auth/register', apiData); // 💎 ВАЖНО: Отправляем apiData с реальным password как строкой

      console.log('✅ [Register] 3. Успешный ответ:', response);

      if (!response.success) {
        throw new Error(response.message || 'Регистрация не удалась');
      }

      // Сохраняем токены в Zustand store
      if (response.tokens?.accessToken && response.tokens?.refreshToken) {
        setTokens(response.tokens.accessToken, response.tokens.refreshToken);
        console.log('✅ [Register] Токены сохранены в store');
      }

      // Сохраняем пользователя в Zustand store
      if (response.user) {
        const userData = {
          id: response.user.id,
          username: response.user.username,
          email: response.user.email,
          displayName: response.user.displayName || response.user.username,
          avatarUrl: response.user.avatarUrl || null,
          rank: response.user.partyRank || response.user.rank || 'Рядовой',
          propagandaLevel: response.user.propagandaLevel || 0,
          achievements: response.user.achievements || [],
          stats: {
            posts: 0,
            following: 0,
            followers: 0
          }
        };
        // 💎 КРИТИЧНО: Сначала устанавливаем пользователя, потом токены
        // Это гарантирует, что isAuthenticated установится правильно
        setUser(userData);
        console.log('✅ [Register] Пользователь сохранен в store:', userData);
      }

      // Вызываем callback для обновления состояния (если есть)
      if (onRegister) {
        onRegister();
      }
      
      // 💎 НАДЕЖНЫЙ РЕДИРЕКТ: Используем window.location.href как fallback
      // Это гарантирует навигацию даже если router.navigate не сработает
      console.log('🧭 [Register] Редирект на главную страницу...');
      setTimeout(() => {
        // Пробуем router.navigate
        router.navigate('home');
        // Fallback: принудительный редирект через window.location
        setTimeout(() => {
          if (window.location.pathname !== '/home') {
            console.log('🔄 [Register] Fallback: принудительный редирект через window.location');
            window.location.href = '/home';
          }
        }, 200);
      }, 100);
      
    } catch (error: any) {
      // 💎 УЛУЧШЕННАЯ ОБРАБОТКА ОШИБОК: Детальное логирование с безопасными проверками
      console.error('❌ [Register] Ошибка регистрации:');
      
      // Безопасное логирование свойств ошибки
      if (error && typeof error === 'object') {
        if (error.message) {
          console.error(`   [Error] Сообщение: ${error.message}`);
        }
        if (error.status !== undefined) {
          console.error(`   [Error] Статус: ${error.status}`);
        }
        if (error.details) {
          console.error(`   [Error] Детали:`, error.details);
        }
        if (error.stack && typeof error.stack === 'string') {
          console.error(`   [Error] Stack:`, error.stack);
        }
      } else {
        console.error(`   [Error] Неизвестный формат ошибки:`, error);
      }
      
      // Извлекаем сообщение об ошибке с приоритетом
      let errorMessage = 'Ошибка при регистрации. Попробуйте еще раз.';
      
      // Приоритет 1: error.message (от apiClient)
      if (error?.message && typeof error.message === 'string') {
        errorMessage = error.message;
      }
      // Приоритет 2: error.details.message (от сервера)
      else if (error?.details?.message && typeof error.details.message === 'string') {
        errorMessage = error.details.message;
      }
      // Приоритет 3: error.details.error (альтернативный формат)
      else if (error?.details?.error && typeof error.details.error === 'string') {
        errorMessage = error.details.error;
      }
      // Приоритет 4: error.details.details[0] (валидация)
      else if (error?.details?.details && Array.isArray(error.details.details) && error.details.details.length > 0) {
        const firstError = error.details.details[0];
        errorMessage = typeof firstError === 'string' ? firstError : (firstError.message || errorMessage);
      }
      
      // Если есть детали валидации, добавляем их к сообщению
      if (error?.details?.details && Array.isArray(error.details.details) && error.details.details.length > 1) {
        const validationErrors = error.details.details
          .map((err: any) => typeof err === 'string' ? err : err.message)
          .filter(Boolean)
          .join(', ');
        if (validationErrors) {
          errorMessage = `${errorMessage}\n\nДетали: ${validationErrors}`;
        }
      }
      
      setApiError(errorMessage);
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <Step1 {...{ username, setUsername, email, setEmail, password, setPassword, confirmPassword, setConfirmPassword, showPassword, setShowPassword, agreeTerms, setAgreeTerms }} />;
      case 2:
        return <Step2 {...{ firstName, setFirstName, lastName, setLastName, patronymic, setPatronymic, birthDate, setBirthDate, gender, setGender, location, setLocation }} />;
      case 3:
        return <Step3 interests={interests} selectedInterests={selectedInterests} toggleInterest={toggleInterest} />;
      case 4:
        return <Step4 />;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-block relative mb-4">
            <div className="text-6xl text-red-600 star-rotate">☭</div>
          </div>
          <h1 className="text-3xl font-bold neon-text-red mb-2">СССР X</h1>
          <p className="text-gray-400">Присоединяйтесь к революции</p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex-1 flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-all ${
                  s < step ? 'bg-red-600 border-red-600 text-white' :
                  s === step ? 'bg-red-600/20 border-red-600 text-red-600' :
                  'bg-gray-900 border-gray-700 text-gray-500'
                }`}>
                  {s < step ? <Check size={20} /> : s}
                </div>
                {s < 4 && (
                  <div className={`flex-1 h-1 mx-2 rounded transition-all ${
                    s < step ? 'bg-red-600' : 'bg-gray-800'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Учетные данные</span>
            <span>Профиль</span>
            <span>Интересы</span>
            <span>Подписки</span>
          </div>
        </div>

        {/* Form Card */}
        <div className="glassmorphic rounded-2xl p-8 border border-red-900/30">
          {/* Отображение ошибок API */}
          {apiError && (
            <div className="mb-6 p-4 bg-red-900/30 border border-red-600/50 rounded-lg">
              <p className="text-red-400 text-sm font-medium">{apiError}</p>
            </div>
          )}
          
          {renderStep()}

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8">
            {step > 1 && (
              <SovietButton
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setStep((step - 1) as RegistrationStep)}
                className="flex-1"
              >
                Назад
              </SovietButton>
            )}
            <SovietButton
              type="button"
              variant="primary"
              size="lg"
              fullWidth={step === 1}
              onClick={handleNextStep}
              loading={isLoading}
              icon={isLoading ? <Loader2 className="animate-spin" /> : undefined}
              disabled={isLoading}
              className={step > 1 ? "flex-1" : "w-full"}
            >
              {isLoading ? 'СОЗДАНИЕ...' : step === 4 ? 'ЗАВЕРШИТЬ РЕГИСТРАЦИЮ' : 'ДАЛЕЕ'}
            </SovietButton>
          </div>
        </div>

        {/* Login Link */}
        <p className="text-center text-gray-400 mt-6">
          Уже есть аккаунт?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-red-500 hover:text-red-400 font-bold transition-colors"
          >
            Войти
          </button>
        </p>
      </div>
    </div>
  );
}

// Step 1: Username, Email & Password
function Step1({ username, setUsername, email, setEmail, password, setPassword, confirmPassword, setConfirmPassword, showPassword, setShowPassword, agreeTerms, setAgreeTerms }: any) {
  const getPasswordStrength = (pwd: string) => {
    if (pwd.length === 0) return { strength: 0, label: '', color: '' };
    if (pwd.length < 6) return { strength: 25, label: 'Слабый', color: 'bg-red-600' };
    if (pwd.length < 10) return { strength: 50, label: 'Средний', color: 'bg-yellow-600' };
    if (!/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd)) return { strength: 75, label: 'Хороший', color: 'bg-green-600' };
    return { strength: 100, label: 'Отличный', color: 'bg-green-500' };
  };

  const strength = getPasswordStrength(password);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Шаг 1: Учетные данные</h2>
        <p className="text-gray-400">Создайте свой аккаунт USSR X</p>
      </div>

      {/* Username */}
      <div>
        <label htmlFor="username" className="block text-sm mb-2 text-gray-300">
          Имя пользователя
        </label>
        <div className="relative">
          <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <SovietInput
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="comrade_ivan"
            className="pl-12 h-12"
            required
            minLength={3}
            maxLength={30}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">Минимум 3 символа, только буквы и цифры</p>
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm mb-2 text-gray-300">
          Электронная почта
        </label>
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <SovietInput
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tovarisch@ussr-x.com"
            className="pl-12 h-12"
            required
          />
        </div>
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className="block text-sm mb-2 text-gray-300">
          Пароль
        </label>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <SovietInput
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="pl-12 pr-12"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {/* Password Strength */}
        {password && (
          <div className="mt-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                <div className={`h-full ${strength.color} transition-all duration-300`} style={{ width: `${strength.strength}%` }}></div>
              </div>
              <span className="text-xs text-gray-400">{strength.label}</span>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label htmlFor="confirmPassword" className="block text-sm mb-2 text-gray-300">
          Подтвердите пароль
        </label>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <SovietInput
            id="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="pl-12 h-12"
            required
          />
        </div>
        {confirmPassword && password !== confirmPassword && (
          <p className="text-xs text-red-500 mt-1">Пароли не совпадают</p>
        )}
      </div>

      {/* Terms Agreement */}
      <div className="flex items-start gap-3 p-4 bg-red-900/10 border border-red-900/30 rounded-lg">
        <Checkbox
          id="terms"
          checked={agreeTerms}
          onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
        />
        <label htmlFor="terms" className="text-sm text-gray-300 cursor-pointer leading-relaxed">
          Я соглашаюсь с{' '}
          <a href="#" className="text-red-500 hover:text-red-400 underline">
            Манифестом USSR X
          </a>
          ,{' '}
          <a href="#" className="text-red-500 hover:text-red-400 underline">
            Условиями использования
          </a>{' '}
          и{' '}
          <a href="#" className="text-red-500 hover:text-red-400 underline">
            Политикой конфиденциальности
          </a>
        </label>
      </div>
    </div>
  );
}

// Step 2: Profile Information
function Step2({ firstName, setFirstName, lastName, setLastName, patronymic, setPatronymic, birthDate, setBirthDate, gender, setGender, location, setLocation }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Шаг 2: Информация профиля</h2>
        <p className="text-gray-400">Расскажите нам о себе, товарищ</p>
      </div>

      {/* Name Fields */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className="block text-sm mb-2 text-gray-300">
            Имя
          </label>
          <SovietInput
            id="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Владимир"
            className="h-12"
            required
          />
        </div>
        <div>
          <label htmlFor="lastName" className="block text-sm mb-2 text-gray-300">
            Фамилия
          </label>
          <SovietInput
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Ленин"
            required
          />
        </div>
      </div>

      {/* Patronymic */}
      <div>
        <label htmlFor="patronymic" className="block text-sm mb-2 text-gray-300">
          Отчество <span className="text-gray-500">(необязательно)</span>
        </label>
        <SovietInput
          id="patronymic"
          value={patronymic}
          onChange={(e) => setPatronymic(e.target.value)}
          placeholder="Ильич"
          size="md"
        />
      </div>

      {/* Birth Date */}
      <div>
        <label htmlFor="birthDate" className="block text-sm mb-2 text-gray-300">
          Дата рождения
        </label>
        <div className="relative">
          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <SovietInput
            id="birthDate"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="pl-12 h-12"
            required
          />
        </div>
      </div>

      {/* Gender */}
      <div>
        <label className="block text-sm mb-3 text-gray-300">Пол</label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: 'male', label: 'Товарищ', icon: '👨' },
            { value: 'female', label: 'Товарищ', icon: '👩' },
            { value: 'other', label: 'Другое', icon: '⚧' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setGender(option.value as any)}
              className={`p-4 rounded-lg border-2 transition-all ${
                gender === option.value
                  ? 'border-red-600 bg-red-600/20'
                  : 'border-gray-700 bg-gray-900 hover:border-gray-600'
              }`}
            >
              <div className="text-2xl mb-1">{option.icon}</div>
              <div className="text-sm">{option.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Location */}
      <div>
        <label htmlFor="location" className="block text-sm mb-2 text-gray-300">
          Местоположение <span className="text-gray-500">(необязательно)</span>
        </label>
        <div className="relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <SovietInput
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Москва, Россия"
            className="pl-12 h-12"
          />
        </div>
      </div>
    </div>
  );
}

// Step 3: Interests Selection
function Step3({ interests, selectedInterests, toggleInterest }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Шаг 3: Интересы</h2>
        <p className="text-gray-400">Выберите минимум 3 интереса</p>
        <p className="text-sm text-gray-500 mt-1">
          Выбрано: {selectedInterests.length}/12
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {interests.map((interest: any) => (
          <button
            key={interest.id}
            type="button"
            onClick={() => toggleInterest(interest.id)}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedInterests.includes(interest.id)
                ? 'border-red-600 bg-red-600/20 scale-105'
                : 'border-gray-700 bg-gray-900 hover:border-gray-600 hover:scale-102'
            }`}
          >
            <div className="text-3xl mb-2">{interest.icon}</div>
            <div className="text-sm font-medium">{interest.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

// Step 4: Follow Suggestions
function Step4() {
  const [following, setFollowing] = useState<string[]>([]);

  const suggestedUsers = [
    { id: '1', name: 'Космическая программа', username: '@ussr_space', avatar: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=100&h=100&fit=crop', bio: 'Официальный канал космической программы СССР' },
    { id: '2', name: 'Советское кино', username: '@sovetskoe_kino', avatar: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=100&h=100&fit=crop', bio: 'Классика советского кинематографа' },
    { id: '3', name: 'Красная площадь', username: '@red_square', avatar: 'https://images.unsplash.com/photo-1513326738677-b964603b136d?w=100&h=100&fit=crop', bio: 'События и культура центра Москвы' },
  ];

  const toggleFollow = (id: string) => {
    setFollowing(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Шаг 4: Рекомендованные подписки</h2>
        <p className="text-gray-400">Начните следить за интересными товарищами</p>
        <p className="text-sm text-red-500 mt-2">Этот шаг можно пропустить</p>
      </div>

      <div className="space-y-3">
        {suggestedUsers.map((user) => (
          <div key={user.id} className="flex items-center gap-4 p-4 bg-gray-900/50 rounded-lg border border-gray-800 hover:border-gray-700 transition-colors">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div className="flex-1 min-w-0">
              <div className="font-bold truncate">{user.name}</div>
              <div className="text-sm text-gray-500 truncate">{user.username}</div>
              <div className="text-xs text-gray-400 mt-1 line-clamp-1">{user.bio}</div>
            </div>
            <SovietButton
              type="button"
              onClick={() => toggleFollow(user.id)}
              variant={following.includes(user.id) ? 'outline' : 'primary'}
            >
              {following.includes(user.id) ? 'ПОДПИСАН' : 'ПОДПИСАТЬСЯ'}
            </SovietButton>
          </div>
        ))}
      </div>
    </div>
  );
}
