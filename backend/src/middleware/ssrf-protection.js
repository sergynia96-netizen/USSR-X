// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - SSRF Protection (A10)                                ║
// ║              Защита от Server-Side Request Forgery атак                   ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { URL } from 'url';
import dns from 'dns/promises';

/**
 * SSRF Protection - prevent requests to internal resources
 */
class SSRFProtection {
  constructor() {
    this.blockedNetworks = [
      // Private IPv4
      { network: '10.0.0.0', prefix: 8 },
      { network: '172.16.0.0', prefix: 12 },
      { network: '192.168.0.0', prefix: 16 },
      // Loopback
      { network: '127.0.0.0', prefix: 8 },
      { network: '::1', prefix: 128 },
      // Link-local
      { network: '169.254.0.0', prefix: 16 },
      // AWS Metadata
      { network: '169.254.169.254', prefix: 32 }
    ];

    this.blockedDomains = [
      'localhost',
      'metadata.google.internal',
      '169.254.169.254',
      'metadata.azure.com',
      'metadata.aws.amazon.com'
    ];
  }

  /**
   * Check if IP is in blocked network
   */
  _isBlockedIP(ip) {
    for (const { network, prefix } of this.blockedNetworks) {
      if (ip.startsWith(network.split('/')[0])) {
        // Simple prefix check
        const ipParts = ip.split('.');
        const networkParts = network.split('.');
        
        if (prefix === 8 && ipParts[0] === networkParts[0]) return true;
        if (prefix === 12 && ipParts[0] === networkParts[0] && ipParts[1] >= 16 && ipParts[1] <= 31) return true;
        if (prefix === 16 && ipParts[0] === networkParts[0] && ipParts[1] === networkParts[1]) return true;
        if (prefix === 32 && ip === network) return true;
      }
    }
    return false;
  }

  /**
   * Validate URL before making external request
   */
  async validateURL(urlString) {
    let url;

    try {
      url = new URL(urlString);
    } catch (error) {
      throw new Error('Invalid URL format');
    }

    // 1. Check protocol (только HTTP/HTTPS)
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('Invalid protocol. Only HTTP and HTTPS allowed');
    }

    // 2. Check for blocked domains
    if (this.blockedDomains.includes(url.hostname.toLowerCase())) {
      throw new Error('Access to this domain is not allowed');
    }

    // 3. Resolve hostname to IP
    let ips;
    try {
      ips = await dns.resolve4(url.hostname);
    } catch (error) {
      // Try IPv6
      try {
        ips = await dns.resolve6(url.hostname);
      } catch (error2) {
        throw new Error('Unable to resolve hostname');
      }
    }

    // 4. Check if IP is in blocked networks
    for (const ipString of ips) {
      if (this._isBlockedIP(ipString)) {
        throw new Error('Access to private IP ranges is not allowed');
      }
    }

    return true;
  }

  /**
   * Safe HTTP client with SSRF protection
   */
  async fetch(urlString, options = {}) {
    // Validate URL
    await this.validateURL(urlString);

    // Make request with timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
      const fetchModule = await import('node-fetch');
      const response = await fetchModule.default(urlString, {
        ...options,
        signal: controller.signal
      });

      clearTimeout(timeout);
      return response;
    } catch (error) {
      clearTimeout(timeout);
      throw error;
    }
  }
}

export default new SSRFProtection();

