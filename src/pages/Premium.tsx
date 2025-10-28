import { useState } from 'react';
import { SubscriptionPlan } from '../types';
import { mockSubscriptionPlans } from '../lib/mockDataEntertainment';
import { Check, Star, Crown, Zap, Ban, Music, Video, HardDrive, Award, Lock, Gift, Sparkles, FileEdit, HelpCircle } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function Premium() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSubscribe = (planId: string, cycle: 'monthly' | 'yearly') => {
    setSelectedPlan(planId);
    // В реальном приложении здесь будет редирект на страницу оплаты
    alert(`Подписка на план ${planId} (${cycle})`);
  };

  const getPlanIcon = (planName: string) => {
    if (planName.includes('Базовый')) return <Star className="w-12 h-12 text-yellow-500" />;
    if (planName.includes('Премиум')) return <Zap className="w-12 h-12 text-purple-500" />;
    if (planName.includes('Генсек')) return <Crown className="w-12 h-12 text-amber-400" />;
    return <Star className="w-12 h-12 text-red-500" />;
  };

  const getPlanGradient = (planName: string) => {
    if (planName.includes('Базовый')) return 'from-yellow-900/20 to-zinc-900/20';
    if (planName.includes('Премиум')) return 'from-purple-900/20 to-zinc-900/20';
    if (planName.includes('Генсек')) return 'from-amber-900/20 to-zinc-900/20';
    return 'from-red-900/20 to-zinc-900/20';
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <div className="relative h-96 bg-gradient-to-b from-red-900/40 to-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200')] bg-cover bg-center opacity-10" />
        
        {/* Animated glow effect */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative h-full flex flex-col items-center justify-center text-center px-8">
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-3">
              <Star className="w-12 h-12 text-red-500 animate-pulse" />
              <h1 className="text-6xl text-red-50">
                СССР X PREMIUM
              </h1>
              <Star className="w-12 h-12 text-red-500 animate-pulse" />
            </div>
            <p className="text-2xl text-red-200/70 max-w-2xl">
              Стань привилегированным товарищем партии
            </p>
            <p className="text-lg text-red-300/50">
              Больше возможностей для строителей коммунизма
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-3 rounded-lg transition-all ${
              billingCycle === 'monthly'
                ? 'bg-red-600 text-white'
                : 'bg-zinc-900/50 text-red-300/70 hover:bg-zinc-900'
            }`}
          >
            Ежемесячно
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-6 py-3 rounded-lg transition-all relative ${
              billingCycle === 'yearly'
                ? 'bg-red-600 text-white'
                : 'bg-zinc-900/50 text-red-300/70 hover:bg-zinc-900'
            }`}
          >
            Ежегодно
            <Badge className="absolute -top-2 -right-2 bg-green-600">
              Экономия 20%
            </Badge>
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {mockSubscriptionPlans.map((plan, index) => {
            const price = billingCycle === 'yearly' && plan.priceYearly
              ? plan.priceYearly
              : plan.priceMonthly;
            const monthlyEquivalent = billingCycle === 'yearly' && plan.priceYearly
              ? Math.floor(plan.priceYearly / 12)
              : plan.priceMonthly;
            
            const isPopular = plan.name.includes('Премиум');
            const isElite = plan.name.includes('Генсек');

            return (
              <Card
                key={plan.id}
                className={`relative overflow-hidden ${
                  isPopular || isElite
                    ? 'border-2 border-red-600 shadow-2xl shadow-red-900/50'
                    : 'border border-red-900/20'
                } bg-gradient-to-b ${getPlanGradient(plan.name)} backdrop-blur-sm transition-all hover:scale-105`}
              >
                {isPopular && (
                  <div className="absolute top-0 left-0 right-0 bg-red-600 text-white text-center py-2 text-sm flex items-center justify-center gap-2">
                    <Star className="w-4 h-4" />
                    <span>ПОПУЛЯРНЫЙ ВЫБОР</span>
                  </div>
                )}
                {isElite && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-600 to-yellow-600 text-white text-center py-2 text-sm flex items-center justify-center gap-2">
                    <Crown className="w-4 h-4" />
                    <span>ЭЛИТНЫЙ ПЛАН</span>
                  </div>
                )}

                <div className={`p-8 ${isPopular || isElite ? 'pt-16' : ''}`}>
                  {/* Icon */}
                  <div className="flex justify-center mb-4">
                    {getPlanIcon(plan.name)}
                  </div>

                  {/* Plan Name */}
                  <h3 className="text-2xl text-center text-red-50 mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-red-300/70 text-center text-sm mb-6">
                    {plan.description}
                  </p>

                  {/* Price */}
                  <div className="text-center mb-8">
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-5xl text-red-50">
                        {monthlyEquivalent}
                      </span>
                      <span className="text-2xl text-red-300/70">₽</span>
                    </div>
                    <p className="text-red-300/50 text-sm mt-2">
                      {billingCycle === 'monthly' ? 'в месяц' : 'в месяц при годовой оплате'}
                    </p>
                    {billingCycle === 'yearly' && plan.priceYearly && (
                      <p className="text-red-300/50 text-xs mt-1">
                        {plan.priceYearly} ₽ в год
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3 text-red-50">
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <Button
                    onClick={() => handleSubscribe(plan.id, billingCycle)}
                    className={`w-full ${
                      isElite
                        ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500'
                        : isPopular
                        ? 'bg-red-600 hover:bg-red-500'
                        : 'bg-zinc-800 hover:bg-zinc-700'
                    } text-white py-6 flex items-center justify-center gap-2`}
                  >
                    {isElite ? (
                      <>
                        <Crown className="w-5 h-5" />
                        <span>Стать Генсеком</span>
                      </>
                    ) : isPopular ? (
                      <>
                        <Zap className="w-5 h-5" />
                        <span>Выбрать план</span>
                      </>
                    ) : (
                      <>
                        <FileEdit className="w-5 h-5" />
                        <span>Подписаться</span>
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Benefits Section */}
        <div className="mb-16">
          <h2 className="text-3xl text-center text-red-50 mb-8 flex items-center justify-center gap-3">
            <Gift className="w-8 h-8 text-red-500" />
            Преимущества премиум подписки
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Ban className="w-12 h-12 text-red-500" />,
                title: 'Без рекламы',
                description: 'Наслаждайтесь контентом без отвлекающей рекламы'
              },
              {
                icon: <Music className="w-12 h-12 text-purple-500" />,
                title: 'HD музыка',
                description: 'Высокое качество звука для ваших любимых треков'
              },
              {
                icon: <Video className="w-12 h-12 text-blue-500" />,
                title: 'Загрузка видео',
                description: 'Делитесь своими видео с товарищами'
              },
              {
                icon: <HardDrive className="w-12 h-12 text-green-500" />,
                title: 'Больше места',
                description: 'До 500 ГБ хранилища для ваших файлов'
              },
              {
                icon: <Award className="w-12 h-12 text-yellow-500" />,
                title: 'Эксклюзивные значки',
                description: 'Уникальные значки для премиум пользователей'
              },
              {
                icon: <Zap className="w-12 h-12 text-orange-500" />,
                title: 'Приоритетная поддержка',
                description: 'Быстрая помощь от нашей команды 24/7'
              },
              {
                icon: <Lock className="w-12 h-12 text-teal-500" />,
                title: 'Закрытые сообщества',
                description: 'Доступ к эксклюзивным сообществам'
              },
              {
                icon: <Sparkles className="w-12 h-12 text-pink-500" />,
                title: 'Бета-тестирование',
                description: 'Первыми пробуйте новые функции'
              }
            ].map((benefit, i) => (
              <Card
                key={i}
                className="bg-zinc-900/30 border-red-900/20 p-6 text-center hover:bg-zinc-900/50 transition-all"
              >
                <div className="text-4xl mb-3">{benefit.icon}</div>
                <h3 className="text-red-50 mb-2">{benefit.title}</h3>
                <p className="text-red-300/70 text-sm">{benefit.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div>
          <h2 className="text-3xl text-center text-red-50 mb-8 flex items-center justify-center gap-3">
            <HelpCircle className="w-8 h-8 text-red-500" />
            Часто задаваемые вопросы
          </h2>

          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                q: 'Могу ли я отменить подписку в любое время?',
                a: 'Да, вы можете отменить подписку в любой момент. Доступ к премиум функциям сохранится до конца оплаченного периода.'
              },
              {
                q: 'Какие способы оплаты доступны?',
                a: 'Мы принимаем банковские карты, ЮMoney, QIWI и другие популярные платежные системы.'
              },
              {
                q: 'Будет ли автоматическое продление?',
                a: 'Да, подписка продлевается автоматически. Вы можете отключить автопродление в настройках.'
              },
              {
                q: 'Могу ли я поменять тариф?',
                a: 'Да, вы можете повысить или понизить тариф в любой момент. При повышении разница будет пересчитана пропорционально.'
              },
              {
                q: 'Есть ли пробный период?',
                a: 'Да, для новых пользователей доступен 7-дневный бесплатный пробный период премиум подписки.'
              }
            ].map((faq, i) => (
              <Card key={i} className="bg-zinc-900/30 border-red-900/20 p-6">
                <h3 className="text-red-50 mb-2">{faq.q}</h3>
                <p className="text-red-300/70 text-sm">{faq.a}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <Card className="bg-gradient-to-r from-red-900/30 to-amber-900/30 border-red-900/50 p-12">
            <h2 className="text-4xl text-red-50 mb-4">
              Готовы стать частью элиты?
            </h2>
            <p className="text-xl text-red-200/70 mb-8">
              Присоединяйтесь к тысячам товарищей с премиум подпиской
            </p>
            <Button
              size="lg"
              className="bg-red-600 hover:bg-red-500 text-white px-12 py-6 text-lg flex items-center gap-3"
            >
              <Star className="w-6 h-6" />
              Начать бесплатный пробный период
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
