// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Sanitize Utilities                                             ║
// ║              Утилиты для очистки данных от чувствительной информации       ║
// ╚════════════════════════════════════════════════════════════════════════════╝

/**
 * Очистка данных пользователя от чувствительной информации
 * @param {Object} user - Объект пользователя из БД
 * @returns {Object} Очищенный объект пользователя
 */
export const sanitizeUser = (user) => {
  if (!user) return null;

  // 💎 Убираем 'password_hash' и 'private_key' (и их варианты)
  const { 
    password_hash, 
    passwordHash,
    private_key_pem,
    privateKeyPem,
    private_key,
    privateKey,
    ...sanitizedUser 
  } = user;
  
  return sanitizedUser;
};

