/**
 * Admin Dashboard
 * Только для пользователей с правами админа
 */

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Users,
  FileText,
  Flag,
  BarChart3,
  TrendingUp,
  Shield,
  Radio
} from 'lucide-react';
import { apiClient } from '@/lib/api/auth-client';

interface PlatformStats {
  total_users: number;
  new_users_24h: number;
  total_posts: number;
  new_posts_24h: number;
  total_likes: number;
  total_follows: number;
  active_spaces: number;
  online_users: number;
}

interface Report {
  id: number;
  reporter_username: string;
  target_username: string;
  reason: string;
  created_at: string;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
    loadReports();
  }, []);

  async function loadStats() {
    try {
      const response = await apiClient.get<{ success: boolean; stats: PlatformStats }>('/api/admin/stats');
      setStats(response.stats);
      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки статистики:', error);
      setLoading(false);
    }
  }

  async function loadReports() {
    try {
      const response = await apiClient.get<{ success: boolean; reports: Report[] }>('/api/admin/reports');
      setReports(response.reports || []);
    } catch (error) {
      console.error('Ошибка загрузки репортов:', error);
    }
  }

  async function resolveReport(reportId: number, action: 'resolved' | 'dismissed') {
    try {
      await apiClient.post(`/api/admin/reports/${reportId}/resolve`, { action });
      loadReports();
    } catch (error) {
      console.error('Ошибка обработки репорта:', error);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin text-6xl">⚙️</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-400">Ошибка загрузки данных</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Заголовок */}
      <Card className="glass-card border-soviet-red-600/30 p-6">
        <h1 className="text-3xl font-bold text-soviet-gold-400 neon-text flex items-center gap-2">
          🚩 СССР X - Админ Панель
        </h1>
        <p className="text-gray-400 mt-2">
          Управление платформой и модерация
        </p>
      </Card>

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card border-soviet-red-600/30 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Всего пользователей</p>
              <p className="text-3xl font-bold text-soviet-gold-400">
                {stats.total_users?.toLocaleString() || 0}
              </p>
              <p className="text-green-400 text-xs mt-1">
                +{stats.new_users_24h || 0} за 24ч
              </p>
            </div>
            <Users className="w-12 h-12 text-soviet-gold-400/50" />
          </div>
        </Card>

        <Card className="glass-card border-soviet-red-600/30 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Всего постов</p>
              <p className="text-3xl font-bold text-soviet-gold-400">
                {stats.total_posts?.toLocaleString() || 0}
              </p>
              <p className="text-green-400 text-xs mt-1">
                +{stats.new_posts_24h || 0} за 24ч
              </p>
            </div>
            <FileText className="w-12 h-12 text-soviet-gold-400/50" />
          </div>
        </Card>

        <Card className="glass-card border-soviet-red-600/30 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Онлайн сейчас</p>
              <p className="text-3xl font-bold text-green-400">
                {stats.online_users?.toLocaleString() || 0}
              </p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-400/50" />
          </div>
        </Card>

        <Card className="glass-card border-soviet-red-600/30 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Active Spaces</p>
              <p className="text-3xl font-bold text-blue-400">
                {stats.active_spaces || 0}
              </p>
            </div>
            <Radio className="w-12 h-12 text-blue-400/50" />
          </div>
        </Card>
      </div>

      {/* Табы */}
      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList className="bg-black/80 border border-soviet-red-600/30">
          <TabsTrigger value="reports">
            <Flag className="w-4 h-4 mr-2" />
            Репорты ({reports.length})
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="w-4 h-4 mr-2" />
            Пользователи
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="w-4 h-4 mr-2" />
            Аналитика
          </TabsTrigger>
          <TabsTrigger value="moderation">
            <Shield className="w-4 h-4 mr-2" />
            Модерация AI
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reports">
          <Card className="glass-card border-soviet-red-600/30 p-6">
            <h3 className="text-xl font-bold text-soviet-gold-400 mb-4">
              Репорты пользователей
            </h3>

            {reports.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                Активных репортов нет 🎉
              </p>
            ) : (
              <div className="space-y-4">
                {reports.map(report => (
                  <Card key={report.id} className="bg-black/40 border-soviet-red-600/20 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-white font-semibold">
                          {report.reporter_username} → {report.target_username}
                        </p>
                        <p className="text-gray-400 text-sm mt-1">
                          Причина: {report.reason}
                        </p>
                        <p className="text-gray-500 text-xs mt-2">
                          {new Date(report.created_at).toLocaleString('ru-RU')}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-green-500 text-green-400"
                          onClick={() => resolveReport(report.id, 'dismissed')}
                        >
                          Отклонить
                        </Button>
                        <Button
                          size="sm"
                          className="bg-red-600 hover:bg-red-700"
                          onClick={() => resolveReport(report.id, 'resolved')}
                        >
                          Забанить
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card className="glass-card border-soviet-red-600/30 p-6">
            <h3 className="text-xl font-bold text-soviet-gold-400 mb-4">
              Управление пользователями
            </h3>
            <p className="text-gray-400">
              Функционал в разработке...
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card className="glass-card border-soviet-red-600/30 p-6">
            <h3 className="text-xl font-bold text-soviet-gold-400 mb-4">
              Аналитика платформы
            </h3>
            <p className="text-gray-400">
              Графики и метрики будут здесь...
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="moderation">
          <Card className="glass-card border-soviet-red-600/30 p-6">
            <h3 className="text-xl font-bold text-soviet-gold-400 mb-4">
              AI Модерация
            </h3>
            <p className="text-gray-400">
              Логи AI модерации будут здесь...
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

