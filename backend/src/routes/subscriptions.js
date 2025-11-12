// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Subscriptions Routes                                           ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { createCheckoutSession, handleStripeWebhook, PLANS } from '../services/subscriptions.js';
import { config } from '../config/environment.js';
import Stripe from 'stripe';

const router = express.Router();

/**
 * GET /api/subscriptions/plans
 * Получить список доступных планов
 */
router.get('/plans', (req, res) => {
  res.json({
    success: true,
    plans: PLANS
  });
});

/**
 * POST /api/subscriptions/checkout
 * Создать Stripe checkout сессию
 */
router.post('/checkout', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { planId } = req.body;

    if (!planId || !PLANS[planId]) {
      return res.status(400).json({
        success: false,
        error: 'Некорректный план'
      });
    }

    const session = await createCheckoutSession(req.user.userId || req.user.id, planId);

    res.json({
      success: true,
      sessionId: session.sessionId,
      url: session.url
    });
  } catch (error) {
    console.error('❌ Ошибка создания checkout:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/subscriptions/webhook
 * Stripe webhook handler
 */
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const stripe = new Stripe(config.stripe.secretKey);
    const sig = req.headers['stripe-signature'];

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, config.stripe.webhookSecret);
    } catch (err) {
      console.error('❌ Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    await handleStripeWebhook(event);

    res.json({ received: true });
  } catch (error) {
    console.error('❌ Webhook error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

