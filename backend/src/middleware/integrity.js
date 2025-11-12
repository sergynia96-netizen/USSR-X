// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Data Integrity Middleware (A08)                      ║
// ║              Webhook signatures, SRI, HMAC verification                    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import crypto from 'crypto';
import encryption from '../utils/encryption.js';

/**
 * Verify webhook signatures (для Stripe, GitHub webhooks)
 */
export function verifyWebhookSignature(secret) {
  return (req, res, next) => {
    const signature = req.headers['x-signature'] || req.headers['x-stripe-signature'];
    const timestamp = req.headers['x-timestamp'];

    if (!signature) {
      return res.status(401).json({
        success: false,
        error: 'Missing signature',
        code: 'SIGNATURE_MISSING'
      });
    }

    // Verify timestamp (prevent replay attacks)
    if (timestamp) {
      const now = Math.floor(Date.now() / 1000);
      if (Math.abs(now - parseInt(timestamp)) > 300) { // 5 minutes
        return res.status(401).json({
          success: false,
          error: 'Signature expired',
          code: 'SIGNATURE_EXPIRED'
        });
      }
    }

    // Compute expected signature
    const payload = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(timestamp ? `${timestamp}.${payload}` : payload)
      .digest('hex');

    // Timing-safe comparison
    let isValid = false;
    try {
      isValid = crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
      );
    } catch (error) {
      // Signature length mismatch
      isValid = false;
    }

    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid signature',
        code: 'SIGNATURE_INVALID'
      });
    }

    next();
  };
}

/**
 * Subresource Integrity (SRI) для CDN assets
 */
export function generateSRI(content) {
  const hash = crypto.createHash('sha384').update(content).digest('base64');
  return `sha384-${hash}`;
}

/**
 * Verify HMAC signature
 */
export function verifyHMAC(data, signature, secret) {
  return encryption.verifySignature(data, signature, secret);
}

