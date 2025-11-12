import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Users, Zap, TrendingUp, Award, BarChart3, X, Send, Github, ChevronDown } from 'lucide-react';
import { router } from '../lib/router';
import { useAuthStore } from '../store/authStore';
import * as THREE from 'three';

export function LandingPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const authUser = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  
  // Более надежная проверка аутентификации
  const hasAuth = isAuthenticated || (authUser && accessToken);

  // Немедленный редирект если аутентифицирован
  useEffect(() => {
    if (hasAuth) {
      console.log('🚩 Аутентифицированный пользователь на Landing Page - редирект на home');
      router.navigate('home');
    }
  }, [hasAuth]);
  
  // Если аутентифицирован, показываем loading во время редиректа
  if (hasAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-spin">☭</div>
          <h1 className="text-2xl font-bold mb-2">USSR X</h1>
          <p className="text-gray-500">Перенаправление...</p>
        </div>
      </div>
    );
  }

  const handleGetStarted = () => {
    router.navigate('register');
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden scroll-smooth">
      <LandingNav onJoinClick={() => scrollToSection('join-section')} />
      <HeroSection onGetStarted={handleGetStarted} />
      <FeaturesSection />
      <StatisticsSection />
      <TestimonialsSection />
      <FinalCTASection onGetStarted={handleGetStarted} />
      <Footer />
    </div>
  );
}

// --- CUSTOM HOOKS ---
const useCountUp = (endStr: string, duration = 2000) => {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLDivElement>(null);
  const end = parseInt(endStr, 10);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          let start = 0;
          const increment = end / (duration / 16);
          const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
              setCount(end);
              clearInterval(timer);
            } else {
              setCount(start);
            }
          }, 16);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [end, duration]);

  return [Math.floor(count).toLocaleString('en-US'), elementRef] as const;
};

// --- THREE.JS BACKGROUND COMPONENT ---
const StarField = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.0008);
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.z = 800;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const colors: number[] = [];
    const colorPalette = [new THREE.Color('#ffffff'), new THREE.Color('#c01530'), new THREE.Color('#666666')];

    for (let i = 0; i < 4000; i++) {
      vertices.push(
        THREE.MathUtils.randFloatSpread(2500),
        THREE.MathUtils.randFloatSpread(2500),
        THREE.MathUtils.randFloatSpread(2500)
      );
      const color =
        Math.random() > 0.95 ? colorPalette[1] : Math.random() > 0.5 ? colorPalette[0] : colorPalette[2];
      colors.push(color.r, color.g, color.b);
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: 1.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });
    const starField = new THREE.Points(geometry, material);
    scene.add(starField);

    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX - window.innerWidth / 2) * 0.02;
      mouseY = (e.clientY - window.innerHeight / 2) * 0.02;
    };
    document.addEventListener('mousemove', handleMouseMove);

    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      starField.rotation.y += 0.0003;
      starField.rotation.x += 0.0001;
      camera.position.x += (mouseX - camera.position.x) * 0.05;
      camera.position.y += (-mouseY - camera.position.y) * 0.05;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousemove', handleMouseMove);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 z-0" />;
};

// --- UI COMPONENTS ---
const SovietSymbol = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 1,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 1,1 4,12A8,8 0 0,1 12,4M10.59,7.41L8.5,9.5L10.59,11.59L12,13L13.41,11.59L15.5,9.5L13.41,7.41L12,6L10.59,7.41M7,11H9V13H7V11M15,11H17V13H15V11Z" transform="rotate(45 12 12)" />
  </svg>
);

const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  element?.scrollIntoView({ behavior: 'smooth' });
};

function LandingNav({ onJoinClick }: { onJoinClick: () => void }) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/70 backdrop-blur-xl border-b border-gray-800 h-16 flex items-center">
      <div className="container mx-auto px-6 flex justify-between items-center h-full max-w-7xl">
        <div
          className="flex items-center space-x-3 group cursor-pointer"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <SovietSymbol className="w-8 h-8 text-red-600 group-hover:animate-pulse transition-all duration-500" />
          <span className="text-xl font-black tracking-widest text-white">USSR X</span>
        </div>
        <div className="hidden md:flex items-center space-x-8 text-[15px] font-medium text-gray-400">
          <button onClick={() => scrollToSection('features')} className="hover:text-white transition-colors">
            Возможности
          </button>
          <button onClick={() => scrollToSection('join-section')} className="hover:text-yellow-500 transition-colors">
            Маркетплейс
          </button>
          <button onClick={() => scrollToSection('stats')} className="hover:text-white transition-colors">
            Статистика
          </button>
        </div>
        <button
          onClick={onJoinClick}
          className="hidden md:block px-6 py-2 bg-white text-black hover:bg-gray-200 transition-all duration-200 rounded-full text-sm font-bold"
        >
          Вступить
        </button>
      </div>
    </nav>
  );
}

function HeroSection({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <section id="hero" className="relative h-screen flex items-center justify-center overflow-hidden bg-black">
      <StarField />
      <div className="relative z-10 text-center px-4 max-w-6xl mx-auto mt-16">
        <div className="mb-10 inline-block animate-float">
          <SovietSymbol className="w-32 h-32 md:w-40 md:h-40 mx-auto text-red-600 drop-shadow-[0_0_30px_rgba(192,21,48,0.8)]" />
        </div>
        <h1 className="text-6xl md:text-[100px] font-black text-white mb-6 tracking-tighter leading-none uppercase drop-shadow-[0_0_40px_rgba(192,21,48,0.5)]">
          СССР <span className="text-red-600">X</span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-400 mb-8 font-normal tracking-wide max-w-2xl mx-auto">
          Советская социальная сеть нового поколения.
        </p>
        <div className="mb-12 flex justify-center">
          <span className="px-4 py-1.5 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 text-sm font-mono-accent tracking-wider uppercase animate-pulse">
            /// Объединяем товарищей по всему миру ///
          </span>
        </div>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6">
          <JoinPartyButton onClick={onGetStarted} size="large" />
          <button
            onClick={() => scrollToSection('features')}
            className="w-full sm:w-auto px-10 py-5 rounded-full text-red-600 font-bold text-lg border-2 border-red-600/30 hover:border-red-600 hover:bg-red-600/10 transition-all"
          >
            О проекте
          </button>
        </div>
      </div>
      <div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce flex flex-col items-center opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
        onClick={() => scrollToSection('features')}
      >
        <span className="text-[10px] text-gray-500 uppercase tracking-[0.2em] mb-2 font-bold">Вниз</span>
        <ChevronDown className="h-5 w-5 text-red-600" />
      </div>
    </section>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  desc,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <div className="bg-black border border-gray-800 p-8 rounded-3xl hover:bg-gray-900 hover:border-red-600 hover:-translate-y-1 transition-all duration-300 group">
      <div className="w-14 h-14 mb-8 rounded-2xl bg-red-600/10 flex items-center justify-center group-hover:scale-110 transition-transform">
        <Icon className="w-7 h-7 text-red-600" />
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-gray-500 leading-relaxed">{desc}</p>
    </div>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: MessageCircle,
      title: 'Посты и Дискуссии',
      description: 'Делитесь мыслями без цензуры буржуазии. Участвуйте в горячих спорах с товарищами.',
    },
    {
      icon: Users,
      title: 'Сообщества',
      description: 'Создавайте профсоюзы и тематические кружки. Объединяйтесь для общих целей.',
    },
    {
      icon: Zap,
      title: 'Молния-Уведомления',
      description: 'Система мгновенного оповещения. Никогда не пропустите важный сигнал от Партии.',
    },
    {
      icon: TrendingUp,
      title: 'Тренды Госплана',
      description: 'Следите за самыми обсуждаемыми темами пятилетки в реальном времени.',
    },
    {
      icon: Award,
      title: 'Доска Почета',
      description: 'Получайте цифровые ордена и медали за активный вклад в развитие сообщества.',
    },
    {
      icon: BarChart3,
      title: 'Аналитика',
      description: 'Подробная статистика вашего влияния. Отслеживайте рост своего авторитета.',
    },
  ];

  return (
    <section id="features" className="py-32 bg-black border-t border-gray-800 relative z-10">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center mb-24">
          <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight uppercase">
            Возможности <span className="text-red-600">X</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">Передовые технологии на службе у пролетариата.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
}

const StatItem = ({ target, label }: { target: number; label: string }) => {
  const [count, ref] = useCountUp(target.toString());
  return (
    <div ref={ref}>
      <div className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter">{count}</div>
      <div className="text-gray-500 font-bold uppercase tracking-widest text-xs">{label}</div>
    </div>
  );
};

function StatisticsSection() {
  return (
    <section id="stats" className="py-24 bg-black border-t border-gray-800 relative z-10">
      <div className="container mx-auto px-6 max-w-7xl">
        <h2 className="text-3xl md:text-5xl font-black text-center text-white mb-16 uppercase tracking-tight">
          Цифры <span className="text-yellow-500 drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]">Пятилетки</span>
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16 text-center">
          <div className="text-red-600 drop-shadow-[0_0_15px_rgba(192,21,48,0.5)]">
            <StatItem target={10000} label="Активных Товарищей" />
          </div>
          <StatItem target={50000} label="Постов в день" />
          <div className="text-yellow-500">
            <StatItem target={1961} label="Год запуска (в душе)" />
          </div>
          <div>
            <div className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter">24/7</div>
            <div className="text-gray-500 font-bold uppercase tracking-widest text-xs">Поддержка партии</div>
          </div>
        </div>
      </div>
    </section>
  );
}

const TestimonialCard = ({
  name,
  username,
  text,
  color = '#ffffff',
}: {
  name: string;
  username: string;
  text: string;
  color?: string;
}) => (
  <div className="bg-black border border-gray-800 p-8 rounded-3xl min-w-[320px] md:min-w-0 snap-center flex flex-col hover:border-red-600 transition-colors">
    <div className="flex items-center mb-6">
      <div
        className="w-12 h-12 rounded-full border-2 border-red-600 mr-4 overflow-hidden flex items-center justify-center font-bold text-white"
        style={{ color, backgroundColor: `${color}20` }}
      >
        {name[0]}
      </div>
      <div>
        <div className="font-bold text-white">{name}</div>
        <div className="text-gray-500 text-sm">{username}</div>
      </div>
    </div>
    <p className="text-gray-300 italic leading-relaxed flex-grow">"{text}"</p>
    <div className="flex text-yellow-500 mt-6 text-sm">★★★★★</div>
  </div>
);

function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-32 bg-gray-900/50 border-t border-gray-800 overflow-hidden relative z-10">
      <div className="container mx-auto px-6 max-w-7xl">
        <h2 className="text-3xl md:text-5xl font-black text-center text-white mb-16 uppercase tracking-tight">
          Голос <span className="text-red-600">Народа</span>
        </h2>
        <div className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto snap-x snap-mandatory pb-8 no-scrollbar">
          <TestimonialCard
            name="Иван Иванов"
            username="@comrade_ivan"
            text="Наконец-то социальная сеть, которая думает о людях, а не о прибыли! Слава разработчикам!"
            color="#FFD700"
          />
          <TestimonialCard
            name="Анна Петрова"
            username="@red_anna"
            text="Удивительное сочетание ностальгии и современных технологий. Интерфейс просто космос!"
            color="#c01530"
          />
          <TestimonialCard
            name="Товарищ Майор"
            username="@kgb_official"
            text="Отличная платформа. Всё видно, всё под контролем. Рекомендую к использованию."
            color="#00D9FF"
          />
        </div>
      </div>
    </section>
  );
}

function FinalCTASection({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <section id="join-section" className="py-40 relative overflow-hidden flex items-center justify-center border-t border-gray-800 bg-black z-10">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div className="mb-12 text-red-600 inline-block opacity-10 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 blur-sm pointer-events-none">
          <SovietSymbol className="w-[500px] h-[500px] animate-spin-slow" />
        </div>
        <h2 className="text-5xl md:text-8xl font-black text-white mb-10 leading-none tracking-tighter relative">
          ГОТОВЫ К<br />
          <span className="text-red-600">РЕВОЛЮЦИИ?</span>
        </h2>
        <JoinPartyButton onClick={onGetStarted} size="large" text="Создать аккаунт" />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-black py-20 border-t border-gray-800 relative z-10">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1">
            <div className="flex items-center space-x-2 mb-6">
              <SovietSymbol className="w-8 h-8 text-red-600" />
              <span className="text-2xl font-black text-white tracking-wider">USSR X</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              Мы строим светлое цифровое будущее, объединяя лучшее из прошлого с технологиями завтрашнего дня.
            </p>
            <div className="flex space-x-4">
              {[X, Send, Github].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-10 h-10 rounded-full bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-400 hover:text-red-600 hover:border-red-600 transition-all"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Навигация</h4>
            <ul className="space-y-3 text-gray-500 text-[15px] font-medium">
              <li>
                <a href="#" className="hover:text-red-600 transition-colors">
                  О нас
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-red-600 transition-colors">
                  Блог
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-red-600 transition-colors">
                  Помощь
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Сообщество</h4>
            <ul className="space-y-3 text-gray-500 text-[15px] font-medium">
              <li>
                <a href="#" className="hover:text-red-600 transition-colors">
                  Telegram
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-red-600 transition-colors">
                  Discord
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-red-600 transition-colors">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Контакты</h4>
            <ul className="space-y-3 text-gray-500 text-[15px] font-medium">
              <li>support@ussr-x.com</li>
              <li>FAQ</li>
              <li>Документация</li>
            </ul>
          </div>
        </div>
        <div className="text-center pt-8 border-t border-gray-800 text-gray-600 text-sm">
          <p>
            © 2025 USSR X. Все права защищены. Made with <span className="text-red-600">❤️</span> for товарищи.
          </p>
        </div>
      </div>
    </footer>
  );
}

function JoinPartyButton({
  onClick,
  size = 'medium',
  text = 'Вступить в партию',
}: {
  onClick: () => void;
  size?: 'medium' | 'large';
  text?: string;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const sizeClasses = size === 'large' ? 'px-16 py-6 text-2xl' : 'px-12 py-5 text-xl';

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative overflow-hidden ${sizeClasses} font-black text-white rounded-full transition-all duration-500 hover:scale-105 hover:-translate-y-1 active:scale-100 cursor-pointer uppercase tracking-widest`}
      style={{
        background: 'linear-gradient(135deg, #c01530 0%, #8b0000 50%, #c01530 100%)',
        backgroundSize: '200% 200%',
        animation: 'gradient-shift-button 3s ease infinite',
        border: '2px solid #FFD700',
        boxShadow: `
          0 0 20px rgba(192, 21, 48, 0.6),
          0 0 40px rgba(192, 21, 48, 0.4),
          0 0 60px rgba(192, 21, 48, 0.2),
          ${isHovered ? '0 0 80px rgba(255, 215, 0, 0.4), inset 0 0 30px rgba(255, 215, 0, 0.1)' : '0 0 30px rgba(255, 215, 0, 0.2)'}
        `,
      }}
    >
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: 'linear-gradient(135deg, #ff5459 0%, #c01530 50%, #8b0000 100%)',
        }}
      />
      {isHovered &&
        Array.from({ length: 8 }).map((_, i) => {
          const randomX = Math.random() * 100;
          const randomY = Math.random() * 100;
          const randomAngle = Math.random() * 360;
          const randomDistance = 30 + Math.random() * 40;
          const endX = Math.cos((randomAngle * Math.PI) / 180) * randomDistance;
          const endY = Math.sin((randomAngle * Math.PI) / 180) * randomDistance;
          return (
            <div
              key={i}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"
              style={{
                left: `${randomX}%`,
                top: `${randomY}%`,
                animation: `particle-explode 0.8s ease-out ${i * 0.05}s forwards`,
                '--end-x': `${endX}px`,
                '--end-y': `${endY}px`,
              } as React.CSSProperties}
            />
          );
        })}
      <span className="relative z-10 flex items-center justify-center gap-3">
        <span className="text-2xl animate-pulse">☭</span>
        <span>{text}</span>
        <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </span>
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
          animation: isHovered ? 'shine-sweep 1.5s ease-in-out' : 'none',
        }}
      />
      <div className="absolute -inset-1 bg-red-600 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-300 -z-10" />
      <div className="absolute -inset-2 bg-yellow-500/30 rounded-full blur-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-20" />
    </button>
  );
}
