// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Search Routes (Elasticsearch)                                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { optionalAuth } from '../middleware/auth.js';
import { searchPosts, searchUsers } from '../services/search.js';

const router = express.Router();

/**
 * GET /api/search
 * Универсальный поиск
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const query = req.query.q;
    const type = req.query.type || 'all'; // all, posts, users
    const page = parseInt(req.query.page) || 1;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Запрос должен содержать минимум 2 символа'
      });
    }

    let results = {};

    if (type === 'all' || type === 'posts') {
      results.posts = await searchPosts(query, page);
    }

    if (type === 'all' || type === 'users') {
      results.users = await searchUsers(query);
    }

    res.json({
      success: true,
      query,
      results
    });
  } catch (error) {
    console.error('❌ Ошибка поиска:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Ошибка поиска'
    });
  }
});

export default router;

