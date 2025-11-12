// USSR X - Clean Mock Data (Empty arrays for new users)
import { User, Post, Trend } from '../types';

// Чистые начальные состояния для новых пользователей
export const mockUsers: User[] = [];
export const mockPosts: Post[] = [];
export const mockTrends: Trend[] = [];

// Функция для получения текущего пользователя (будет заменена на реальную логику)
export const getCurrentUser = (): User | null => {
  // Вернет null для новых пользователей - будет загружаться из API
  return null;
};
