// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Community Model                                               ║
// ║              Работа с таблицей communities                                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { pgPool } from '../config/database.js';

export class Community {
  /**
   * Создать новое сообщество
   */
  static async create(data) {
    const {
      name,
      slug,
      description,
      communityType = 'public',
      communityCategory = 'general',
      creatorId
    } = data;

    const result = await pgPool.query(
      `INSERT INTO communities (
        name, slug, description, community_type, community_category, creator_id
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [name, slug, description, communityType, communityCategory, creatorId]
    );

    return result.rows[0];
  }

  /**
   * Найти сообщество по slug
   */
  static async findBySlug(slug) {
    const result = await pgPool.query(
      'SELECT * FROM communities WHERE slug = $1',
      [slug]
    );

    return result.rows[0] || null;
  }

  /**
   * Найти сообщество по ID
   */
  static async findById(id) {
    const result = await pgPool.query(
      'SELECT * FROM communities WHERE id = $1',
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Получить список сообществ с фильтрацией
   */
  static async list({ limit = 20, offset = 0, category, type } = {}) {
    let query = 'SELECT * FROM communities WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (category) {
      query += ` AND community_category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (type) {
      query += ` AND community_type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const result = await pgPool.query(query, params);
    return result.rows;
  }

  /**
   * Обновить сообщество
   */
  static async update(id, data) {
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.slug !== undefined) {
      updates.push(`slug = $${paramIndex++}`);
      values.push(data.slug);
    }
    if (data.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(data.description);
    }
    if (data.avatarUrl !== undefined) {
      updates.push(`avatar_url = $${paramIndex++}`);
      values.push(data.avatarUrl);
    }
    if (data.coverUrl !== undefined) {
      updates.push(`cover_url = $${paramIndex++}`);
      values.push(data.coverUrl);
    }
    if (data.communityType !== undefined) {
      updates.push(`community_type = $${paramIndex++}`);
      values.push(data.communityType);
    }
    if (data.communityCategory !== undefined) {
      updates.push(`community_category = $${paramIndex++}`);
      values.push(data.communityCategory);
    }

    if (updates.length === 0) {
      return null;
    }

    values.push(id);
    const query = `
      UPDATE communities
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await pgPool.query(query, values);
    return result.rows[0] || null;
  }

  /**
   * Удалить сообщество
   */
  static async delete(id) {
    const result = await pgPool.query(
      'DELETE FROM communities WHERE id = $1 RETURNING *',
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Увеличить счетчик участников
   */
  static async incrementMembersCount(id) {
    const result = await pgPool.query(
      'UPDATE communities SET members_count = members_count + 1 WHERE id = $1 RETURNING *',
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Уменьшить счетчик участников
   */
  static async decrementMembersCount(id) {
    const result = await pgPool.query(
      'UPDATE communities SET members_count = GREATEST(members_count - 1, 0) WHERE id = $1 RETURNING *',
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Увеличить счетчик постов
   */
  static async incrementPostsCount(id) {
    const result = await pgPool.query(
      'UPDATE communities SET posts_count = posts_count + 1 WHERE id = $1 RETURNING *',
      [id]
    );

    return result.rows[0] || null;
  }
}

