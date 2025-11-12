// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              OAuth2 Routes                                                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { discordAuth, googleAuth } from '../services/oauth.js';
import { config } from '../config/environment.js';

const router = express.Router();

/**
 * GET /api/oauth/discord
 * Redirect на Discord авторизацию
 */
router.get('/discord', (req, res) => {
  const authUrl = `https://discord.com/api/oauth2/authorize?client_id=${config.oauth.discord.clientId}&redirect_uri=${encodeURIComponent(config.oauth.discord.redirectUri)}&response_type=code&scope=identify%20email`;

  res.redirect(authUrl);
});

/**
 * GET /api/oauth/discord/callback
 * Callback от Discord
 */
router.get('/discord/callback', async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({
        success: false,
        error: 'Код авторизации не предоставлен'
      });
    }

    const result = await discordAuth(code);

    // Redirect на frontend с токенами
    const redirectUrl = `${config.FRONTEND_URL}/auth/callback?access_token=${result.tokens.accessToken}&refresh_token=${result.tokens.refreshToken}`;

    res.redirect(redirectUrl);
  } catch (error) {
    console.error('❌ Discord callback error:', error);
    res.redirect(`${config.FRONTEND_URL}/login?error=oauth_failed`);
  }
});

/**
 * GET /api/oauth/google
 * Redirect на Google авторизацию
 */
router.get('/google', (req, res) => {
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${config.oauth.google.clientId}&redirect_uri=${encodeURIComponent(config.oauth.google.redirectUri)}&response_type=code&scope=openid%20email%20profile`;

  res.redirect(authUrl);
});

/**
 * GET /api/oauth/google/callback
 * Callback от Google
 */
router.get('/google/callback', async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({
        success: false,
        error: 'Код авторизации не предоставлен'
      });
    }

    const result = await googleAuth(code);

    const redirectUrl = `${config.FRONTEND_URL}/auth/callback?access_token=${result.tokens.accessToken}&refresh_token=${result.tokens.refreshToken}`;

    res.redirect(redirectUrl);
  } catch (error) {
    console.error('❌ Google callback error:', error);
    res.redirect(`${config.FRONTEND_URL}/login?error=oauth_failed`);
  }
});

export default router;

