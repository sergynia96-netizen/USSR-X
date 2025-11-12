// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Search Routes                                                  ║
// ║              API роуты для поиска через Elasticsearch                       ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Router } from 'express';
import { runSearch } from '../services/searchService.js'; // (Промпт 10.5)

const router = Router();

// 💎 Промпт 10.4: НОВЫЙ РОУТ: GET /api/search?q=query&type=posts|users|all
router.get('/', async (req, res, next) => {
  try {
    const { q, type = 'all', page = 1, limit = 10 } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, message: 'Поисковый запрос (q) обязателен' });
    }

    console.log(`🚀 [API /search] Запрос: "${q}", Тип: ${type}`);

    // 1. Вызываем сервис (Промпт 10.5)
    const results = await runSearch({
      query: String(q),
      type: String(type),
      page: parseInt(page),
      limit: parseInt(limit)
    });

    res.status(200).json({ success: true, results });

  } catch (error) {
    console.error(`❌ [API /search] Ошибка:`, error.message);
    next(error);
  }
});

export default router;

