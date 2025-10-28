import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Checkbox } from '../components/ui/checkbox';

interface LoginProps {
  onLogin: () => void;
  onSwitchToRegister: () => void;
}

export function Login({ onLogin, onSwitchToRegister }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      onLogin();
    }, 1000);
  };

  return (
    <div className="min-h-screen flex bg-black">
      {/* Hero Section - Left */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-950 via-black to-gray-900"></div>
        
        {/* Neon Grid Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="grid grid-cols-8 grid-rows-8 h-full">
            {Array.from({ length: 64 }).map((_, i) => (
              <div key={i} className="border border-red-600/50"></div>
            ))}
          </div>
        </div>

        {/* Glowing Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl" style={{ animationDelay: '1s' }}></div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full p-12">
          {/* Soviet Star Logo */}
          <div className="mb-8 relative group">
            <div className="absolute inset-0 bg-red-600/30 blur-2xl rounded-full group-hover:bg-red-600/50 transition-all duration-300"></div>
            <div className="relative text-9xl text-red-600 star-rotate">☭</div>
          </div>

          {/* Hero Text */}
          <h1 className="text-5xl font-bold mb-4 text-center">
            <span className="neon-text-red tracking-wider">СССР X</span>
          </h1>
          <p className="text-xl text-gray-400 text-center max-w-md mb-8">
            Революция социальных сетей с неоновой советской эстетикой
          </p>

          {/* Features */}
          <div className="space-y-4 text-gray-300">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-red-600 rounded-full neon-pulse"></div>
              <span>Единство товарищей в реальном времени</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-red-600 rounded-full neon-pulse" style={{ animationDelay: '0.3s' }}></div>
              <span>Геймификация и достижения</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-red-600 rounded-full neon-pulse" style={{ animationDelay: '0.6s' }}></div>
              <span>Музыка, видео и маркетплейс</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section - Right */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-block relative mb-4">
              <div className="text-6xl text-red-600">☭</div>
            </div>
            <h1 className="text-3xl font-bold neon-text-red">СССР X</h1>
          </div>

          {/* Form Card */}
          <div className="glassmorphic rounded-2xl p-8 border border-red-900/30">
            <h2 className="text-3xl font-bold mb-2">Вход</h2>
            <p className="text-gray-400 mb-8">Добро пожаловать обратно, товарищ!</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Input */}
              <div>
                <label htmlFor="email" className="block text-sm mb-2 text-gray-300">
                  Электронная почта
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tovarisch@ussr-x.com"
                    className="pl-12 bg-black/50 border-gray-700 focus:border-red-600 h-12"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label htmlFor="password" className="block text-sm mb-2 text-gray-300">
                  Пароль
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-12 pr-12 bg-black/50 border-gray-700 focus:border-red-600 h-12"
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
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <label htmlFor="remember" className="text-sm text-gray-300 cursor-pointer">
                    Запомнить меня
                  </label>
                </div>
                <button
                  type="button"
                  className="text-sm text-red-500 hover:text-red-400 transition-colors"
                >
                  Забыли пароль?
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-900/20 border border-red-600/50 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-bold neon-pulse"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Вход...
                  </>
                ) : (
                  'ВОЙТИ'
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-black/50 text-gray-500">или продолжить с</span>
              </div>
            </div>

            {/* Social Login Buttons */}
            <div className="grid grid-cols-3 gap-3">
              <button className="p-3 bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-lg transition-colors flex items-center justify-center group">
                <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform">
                  VK
                </div>
              </button>
              <button className="p-3 bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-lg transition-colors flex items-center justify-center group">
                <div className="w-6 h-6 bg-sky-500 rounded flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform">
                  TG
                </div>
              </button>
              <button className="p-3 bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-lg transition-colors flex items-center justify-center group">
                <div className="w-6 h-6 bg-white rounded flex items-center justify-center text-gray-900 text-xs font-bold group-hover:scale-110 transition-transform">
                  G
                </div>
              </button>
            </div>

            {/* Register Link */}
            <p className="text-center text-gray-400 mt-8">
              Нет аккаунта?{' '}
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="text-red-500 hover:text-red-400 font-bold transition-colors"
              >
                Зарегистрироваться
              </button>
            </p>
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-gray-600 mt-8">
            Присоединяясь к USSR X, вы соглашаетесь с{' '}
            <a href="#" className="text-gray-500 hover:text-gray-400 underline">
              Условиями использования
            </a>{' '}
            и{' '}
            <a href="#" className="text-gray-500 hover:text-gray-400 underline">
              Политикой конфиденциальности
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
