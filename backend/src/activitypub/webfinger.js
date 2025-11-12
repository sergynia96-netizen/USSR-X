// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              WEBFINGER PROTOCOL                                            ║
// ║              Механизм обнаружения пользователей в Fediverse                ║
// ║              RFC 7033: https://tools.ietf.org/html/rfc7033                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

/**
 * WebFinger - механизм обнаружения пользователей в Fediverse
 * 
 * RFC 7033: https://tools.ietf.org/html/rfc7033
 * 
 * Пример запроса: /.well-known/webfinger?resource=acct:lenin@ussrx.social
 * 
 * @param {Object} user - Пользователь из БД
 * @param {string} domain - Домен инстанса
 * @returns {Object} WebFinger JSON Resource Descriptor (JRD)
 */
export function createWebFingerResponse(user, domain) {
  const actorUrl = `https://${domain}/users/${user.username}`;

  return {
    subject: `acct:${user.username}@${domain}`,
    
    aliases: [
      actorUrl,
      `https://${domain}/@${user.username}`
    ],
    
    links: [
      {
        rel: 'self',
        type: 'application/activity+json',
        href: actorUrl
      },
      {
        rel: 'http://webfinger.net/rel/profile-page',
        type: 'text/html',
        href: `https://${domain}/@${user.username}`
      },
      ...(user.avatar_url ? [{
        rel: 'http://webfinger.net/rel/avatar',
        href: user.avatar_url
      }] : [])
    ]
  };
}

/**
 * Парсинг resource параметра из WebFinger запроса
 * 
 * @param {string} resource - Значение параметра resource (например, "acct:user@domain.com")
 * @returns {Object|null} Объект с username и domain или null если невалидно
 */
export function parseWebFingerResource(resource) {
  if (!resource || !resource.startsWith('acct:')) {
    return null;
  }

  const parts = resource.replace('acct:', '').split('@');
  if (parts.length !== 2) {
    return null;
  }

  return {
    username: parts[0],
    domain: parts[1]
  };
}

