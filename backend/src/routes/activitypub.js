// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ACTIVITYPUB ROUTES                                             ║
// ║              Маршруты для ActivityPub протокола                            ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { userToActor } from '../activitypub/actor.js';
import { createWebFingerResponse, parseWebFingerResource } from '../activitypub/webfinger.js';
import { verifySignature } from '../activitypub/http-signature.js';
import { processInboxActivity } from '../activitypub/handlers/index.js';
import { fetchRemoteActor } from '../activitypub/fetcher.js';
import { getOutbox, getOutboxSummary } from '../activitypub/outbox.js';
import { pgPool } from '../config/database.js';
import { config } from '../config/environment.js';
import { federationModeration } from '../services/federationModeration.js';

const router = express.Router();

// Извлекаем домен из конфигурации
let DOMAIN = config.DOMAIN || 'localhost:3000';
if (!DOMAIN.includes(':')) {
  // Если домен без порта, добавляем порт из конфигурации
  DOMAIN = `${DOMAIN}:${config.PORT}`;
}

/**
 * WebFinger endpoint
 * 
 * RFC 7033: https://tools.ietf.org/html/rfc7033
 * Пример: /.well-known/webfinger?resource=acct:user@domain.com
 */
router.get('/.well-known/webfinger', async (req, res) => {
  try {
    const resource = req.query.resource;
    
    if (!resource) {
      return res.status(400).json({ error: 'Missing resource parameter' });
    }

    const parsed = parseWebFingerResource(resource);
    if (!parsed) {
      return res.status(400).json({ error: 'Invalid resource parameter' });
    }

    // Проверяем, что запрос к нашему домену
    if (parsed.domain !== DOMAIN) {
      return res.status(404).json({ error: 'User not found' });
    }

    const result = await pgPool.query(
      'SELECT * FROM users WHERE username = $1',
      [parsed.username]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    const webfingerData = createWebFingerResponse(user, DOMAIN);

    res.setHeader('Content-Type', 'application/jrd+json; charset=utf-8');
    res.json(webfingerData);
  } catch (error) {
    console.error('[ActivityPub] WebFinger error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Actor endpoint
 * 
 * Возвращает ActivityPub Actor объект для пользователя
 * Пример: /users/username
 */
router.get('/users/:username', async (req, res) => {
  try {
    const { username } = req.params;

    const result = await pgPool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    
    // Проверяем, что у пользователя есть ключи
    if (!user.public_key_pem) {
      return res.status(500).json({ 
        error: 'User not configured for ActivityPub',
        message: 'User keys not generated'
      });
    }

    const actor = userToActor(user, DOMAIN);

    res.setHeader('Content-Type', 'application/activity+json; charset=utf-8');
    res.json(actor);
  } catch (error) {
    console.error('[ActivityPub] Actor endpoint error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Inbox endpoint (принимает входящие активности)
 * 
 * Полная реализация с проверкой HTTP подписи и обработкой активностей
 */
router.post('/users/:username/inbox', async (req, res) => {
  const { username } = req.params;
  const activity = req.body;

  try {
    // 1. Находим целевого пользователя
    const userResult = await pgPool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const targetUser = userResult.rows[0];

    // 2. Получаем публичный ключ отправителя
    const actorUrl = typeof activity.actor === 'string' 
      ? activity.actor 
      : activity.actor.id;

    const remoteActor = await fetchRemoteActor(actorUrl);
    if (!remoteActor || !remoteActor.publicKey) {
      console.error(`❌ Невалидный актер: ${actorUrl}`);
      return res.status(400).json({ error: 'Invalid actor' });
    }

    // 3. Проверяем HTTP подпись
    const isValid = await verifySignature(req, remoteActor.publicKey.publicKeyPem);
    if (!isValid) {
      console.error(`❌ Неверная подпись от ${actorUrl}`);
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // 4. Сохраняем активность в БД (для отладки и повторной обработки)
    await pgPool.query(
      `INSERT INTO inbox_activities (
        actor_id, activity_type, activity_data, remote_actor_url
      ) VALUES ($1, $2, $3, $4)`,
      [targetUser.id, activity.type, JSON.stringify(activity), actorUrl]
    );

    // 5. Обрабатываем активность асинхронно (передаем app для доступа к io)
    processInboxActivity(activity, targetUser, req.app)
      .then(result => {
        console.log(`✅ Активность обработана:`, result);
      })
      .catch(error => {
        console.error(`❌ Ошибка обработки активности:`, error);
      });

    // 6. Возвращаем 202 Accepted (стандарт ActivityPub)
    res.status(202).json({ message: 'Accepted' });
  } catch (error) {
    console.error('❌ Ошибка в inbox:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Outbox endpoint (список исходящих активностей пользователя)
 * 
 * Полная реализация с пагинацией через OrderedCollection
 */
router.get('/users/:username/outbox', async (req, res) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page) || 1;

    // Если page не указан, возвращаем summary
    if (!req.query.page) {
      const summary = await getOutboxSummary(username);
      res.setHeader('Content-Type', 'application/activity+json; charset=utf-8');
      return res.json(summary);
    }

    // Возвращаем страницу с активностями
    const outbox = await getOutbox(username, page);
    res.setHeader('Content-Type', 'application/activity+json; charset=utf-8');
    res.json(outbox);
  } catch (error) {
    console.error('[ActivityPub] Outbox error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Followers endpoint
 */
router.get('/users/:username/followers', async (req, res) => {
  try {
    const { username } = req.params;

    const result = await pgPool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // TODO: Получение списка подписчиков

    res.setHeader('Content-Type', 'application/activity+json; charset=utf-8');
    res.json({
      '@context': 'https://www.w3.org/ns/activitystreams',
      type: 'OrderedCollection',
      totalItems: 0,
      orderedItems: []
    });
  } catch (error) {
    console.error('[ActivityPub] Followers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Following endpoint
 */
router.get('/users/:username/following', async (req, res) => {
  try {
    const { username } = req.params;

    const result = await pgPool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // TODO: Получение списка подписок

    res.setHeader('Content-Type', 'application/activity+json; charset=utf-8');
    res.json({
      '@context': 'https://www.w3.org/ns/activitystreams',
      type: 'OrderedCollection',
      totalItems: 0,
      orderedItems: []
    });
  } catch (error) {
    console.error('[ActivityPub] Following error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Federation Moderation endpoints
 */

// Блокировка домена
router.post('/admin/federation/block', async (req, res) => {
  try {
    const { domain, reason } = req.body;
    
    if (!domain) {
      return res.status(400).json({ error: 'Domain is required' });
    }

    const result = await federationModeration.blockDomain(domain, reason);
    res.json(result);
  } catch (error) {
    console.error('[ActivityPub] Block domain error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Одобрение домена
router.post('/admin/federation/approve', async (req, res) => {
  try {
    const { domain } = req.body;
    
    if (!domain) {
      return res.status(400).json({ error: 'Domain is required' });
    }

    const result = await federationModeration.approveDomain(domain);
    res.json(result);
  } catch (error) {
    console.error('[ActivityPub] Approve domain error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Список заблокированных доменов
router.get('/admin/federation/blocked', async (req, res) => {
  try {
    const domains = await federationModeration.getBlockedDomains();
    res.json(domains);
  } catch (error) {
    console.error('[ActivityPub] Get blocked domains error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Список одобренных доменов
router.get('/admin/federation/allowed', async (req, res) => {
  try {
    const domains = await federationModeration.getAllowedDomains();
    res.json(domains);
  } catch (error) {
    console.error('[ActivityPub] Get allowed domains error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

