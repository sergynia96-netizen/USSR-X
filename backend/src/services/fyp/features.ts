// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FYP ALGORITHM - FEATURE ENGINEERING                          ║
// ║              Персональная лента (For You Page) - Признаки                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

/**
 * Русский: Типы признаков для ML алгоритма FYP
 * English: Feature types for FYP ML algorithm
 */

// ====== USER FEATURES ======
export interface UserFeatures {
  // Engagement history
  avgDwell: number; // Среднее время просмотра постов (секунды)
  clickThroughRate: number; // CTR на рекомендациях (0-1)
  likeRate: number; // Доля постов, которые лайкнули (0-1)
  commentRate: number; // Доля постов, на которые прокомментировали (0-1)
  shareRate: number; // Доля постов, которые поделились (0-1)

  // Temporal patterns
  activeHours: number[]; // Часы, когда пользователь наиболее активен [0-23]
  lastActiveTime: number; // Секунд с последней активности
  engagementTrend: number; // Тренд вовлеченности (+/-) за последнюю неделю

  // Content preferences
  preferredCategories: string[]; // Топ-5 категорий
  preferredCreators: string[]; // Топ-10 отслеживаемых создателей
  contentRecency: number; // Предпочтение свежего контента (0-1)

  // Social graph
  followerCount: number;
  followingCount: number;
  mutualFollows: number; // Количество взаимных подписок

  // Metadata
  tier: 'free' | 'premium' | 'enterprise';
  country: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
}

// ====== POST FEATURES ======
export interface PostFeatures {
  id: string;
  authorId: string;

  // Content signals
  contentLength: number; // Длина текста в символах
  mediaCount: number; // Количество изображений/видео
  hashtagCount: number; // Количество хештегов
  mentionCount: number; // Количество упоминаний
  urlCount: number; // Количество URL

  // Author signals
  authorFollowers: number;
  authorEngagementRate: number; // Средний ER создателя
  authorAgeHours: number; // Часов с создания аккаунта
  authorIsVerified: boolean;

  // Engagement signals (real-time)
  likes: number;
  comments: number;
  shares: number;
  views: number;

  // Temporal signals
  ageHours: number; // Часов с создания поста
  ageCategory: 'new' | 'recent' | 'trending' | 'viral' | 'archive';

  // Category & hashtag
  categories: string[];
  hashtags: string[];

  // Quality signals
  hasMedia: boolean;
  isVerifiedAuthor: boolean;
  engagementRate: number; // (likes + comments + shares) / views
}

// ====== INTERACTION FEATURES ======
export interface InteractionFeatures {
  postId: string;
  authorId: string;
  categories: string[];

  // Direct signals
  didLike: boolean;
  didComment: boolean;
  didShare: boolean;
  dwellTime: number; // Секунд просмотра
  wasReported: boolean;

  // Derived signals (computed)
  authorSimilarity: number; // Насколько похож на отслеживаемых создателей (0-1)
  categoryAffinity: number; // Насколько соответствует интересам пользователя (0-1)
  temporalScore: number; // Насколько соответствует активным часам (0-1)
  diversityScore: number; // Насколько ново/разнообразно (0-1)
  qualityScore: number; // Качество поста (0-1)
}

// ====== FEATURE EXTRACTION HELPERS ======

/**
 * Extract user features from database
 */
export async function extractUserFeatures(
  userId: string,
  db: any,
  redis: any
): Promise<UserFeatures> {
  // Получаем базовую информацию о пользователе
  const userQuery = `
    SELECT 
      tier, country, device_type,
      follower_count, following_count,
      created_at
    FROM users
    WHERE id = $1
  `;
  const userResult = await db.query(userQuery, [userId]);
  const user = userResult.rows[0];

  if (!user) {
    throw new Error(`User ${userId} not found`);
  }

  // Получаем историю взаимодействий из Redis
  const interactions = await redis.lrange(`user:${userId}:interactions`, 0, 1000);

  // Вычисляем метрики вовлеченности
  let totalDwell = 0;
  let clicks = 0;
  let likes = 0;
  let comments = 0;
  let shares = 0;
  let totalInteractions = 0;

  const hourCounts = new Map<number, number>();
  const categoryCounts = new Map<string, number>();
  const creatorCounts = new Map<string, number>();

  interactions.forEach((interactionJson: string) => {
    try {
      const interaction = JSON.parse(interactionJson);
      totalInteractions++;

      if (interaction.dwellTime) totalDwell += interaction.dwellTime;
      if (interaction.clicked) clicks++;
      if (interaction.liked) likes++;
      if (interaction.commented) comments++;
      if (interaction.shared) shares++;

      // Temporal patterns
      if (interaction.timestamp) {
        const hour = new Date(interaction.timestamp).getHours();
        hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);
      }

      // Content preferences
      if (interaction.categories) {
        interaction.categories.forEach((cat: string) => {
          categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
        });
      }

      if (interaction.authorId) {
        creatorCounts.set(
          interaction.authorId,
          (creatorCounts.get(interaction.authorId) || 0) + 1
        );
      }
    } catch (e) {
      // Skip invalid interactions
    }
  });

  // Топ активных часов (топ 5)
  const activeHours = Array.from(hourCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([hour]) => hour);

  // Топ категорий (топ 5)
  const preferredCategories = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([cat]) => cat);

  // Топ создателей (топ 10)
  const preferredCreators = Array.from(creatorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([creatorId]) => creatorId);

  // Взаимные подписки
  const mutualFollowsQuery = `
    SELECT COUNT(*) as count
    FROM follows f1
    INNER JOIN follows f2 ON f1.follower_id = f2.following_id
    WHERE f1.follower_id = $1 AND f2.follower_id = f1.following_id
  `;
  const mutualResult = await db.query(mutualFollowsQuery, [userId]);
  const mutualFollows = parseInt(mutualResult.rows[0]?.count || '0', 10);

  return {
    avgDwell: totalInteractions > 0 ? totalDwell / totalInteractions : 0,
    clickThroughRate: totalInteractions > 0 ? clicks / totalInteractions : 0,
    likeRate: totalInteractions > 0 ? likes / totalInteractions : 0,
    commentRate: totalInteractions > 0 ? comments / totalInteractions : 0,
    shareRate: totalInteractions > 0 ? shares / totalInteractions : 0,

    activeHours: activeHours.length > 0 ? activeHours : [12, 18, 20], // Default если нет данных
    lastActiveTime: await getLastActiveTime(userId, redis),
    engagementTrend: await calculateEngagementTrend(userId, redis),

    preferredCategories,
    preferredCreators,
    contentRecency: 0.7, // Default preference for recent content

    followerCount: user.follower_count || 0,
    followingCount: user.following_count || 0,
    mutualFollows,

    tier: user.tier || 'free',
    country: user.country || 'unknown',
    deviceType: (user.device_type as any) || 'mobile',
  };
}

/**
 * Extract post features from database
 */
export async function extractPostFeatures(
  postId: string,
  db: any,
  redis: any
): Promise<PostFeatures> {
  // Получаем пост с метаданными
  const postQuery = `
    SELECT 
      p.*,
      u.follower_count as author_followers,
      u.created_at as author_created_at,
      u.is_verified as author_is_verified
    FROM posts p
    INNER JOIN users u ON p.author_id = u.id
    WHERE p.id = $1
  `;
  const postResult = await db.query(postQuery, [postId]);

  if (postResult.rows.length === 0) {
    throw new Error(`Post ${postId} not found`);
  }

  const post = postResult.rows[0];

  // Получаем статистику взаимодействий
  const likesQuery = 'SELECT COUNT(*) as count FROM post_likes WHERE post_id = $1';
  const commentsQuery = 'SELECT COUNT(*) as count FROM post_comments WHERE post_id = $1';
  const sharesQuery = 'SELECT COUNT(*) as count FROM post_shares WHERE post_id = $1';

  const [likesResult, commentsResult, sharesResult] = await Promise.all([
    db.query(likesQuery, [postId]),
    db.query(commentsQuery, [postId]),
    db.query(sharesQuery, [postId]),
  ]);

  const likes = parseInt(likesResult.rows[0]?.count || '0', 10);
  const comments = parseInt(commentsResult.rows[0]?.count || '0', 10);
  const shares = parseInt(sharesResult.rows[0]?.count || '0', 10);

  // Получаем views из Redis (real-time)
  const views = parseInt((await redis.get(`post:${postId}:views`)) || '0', 10);

  // Получаем хештеги и категории
  const tagsQuery = 'SELECT tag FROM post_tags WHERE post_id = $1';
  const tagsResult = await db.query(tagsQuery, [postId]);
  const hashtags = tagsResult.rows.map((r: any) => r.tag);

  // Определяем категории (можно улучшить через NLP)
  const categories = extractCategories(post.content, hashtags);

  // Вычисляем возраст поста
  const createdAt = new Date(post.created_at);
  const ageHours = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);

  // Определяем возрастную категорию
  let ageCategory: PostFeatures['ageCategory'] = 'archive';
  if (ageHours < 1) ageCategory = 'new';
  else if (ageHours < 24) ageCategory = 'recent';
  else if (ageHours < 168) ageCategory = 'trending';
  else if (likes + comments + shares > 100) ageCategory = 'viral';

  // Вычисляем ER создателя (из кеша или вычисляем)
  const authorER = await getAuthorEngagementRate(post.author_id, db, redis);

  // Вычисляем ER поста
  const engagementRate = views > 0 ? (likes + comments + shares) / views : 0;

  return {
    id: post.id,
    authorId: post.author_id,

    contentLength: (post.content || '').length,
    mediaCount: post.media_count || 0,
    hashtagCount: hashtags.length,
    mentionCount: (post.content?.match(/@\w+/g) || []).length,
    urlCount: (post.content?.match(/https?:\/\/\S+/g) || []).length,

    authorFollowers: post.author_followers || 0,
    authorEngagementRate: authorER,
    authorAgeHours: post.author_created_at
      ? (Date.now() - new Date(post.author_created_at).getTime()) / (1000 * 60 * 60)
      : 0,
    authorIsVerified: post.author_is_verified || false,

    likes,
    comments,
    shares,
    views,

    ageHours,
    ageCategory,

    categories,
    hashtags,

    hasMedia: post.media_count > 0,
    isVerifiedAuthor: post.author_is_verified || false,
    engagementRate,
  };
}

// ====== HELPER FUNCTIONS ======

async function getLastActiveTime(userId: string, redis: any): Promise<number> {
  const lastActive = await redis.get(`user:${userId}:last_active`);
  if (!lastActive) return 86400; // 24 hours default

  const lastActiveTime = parseInt(lastActive, 10);
  return Math.floor((Date.now() / 1000 - lastActiveTime));
}

async function calculateEngagementTrend(userId: string, redis: any): Promise<number> {
  // Сравниваем последнюю неделю с предыдущей
  const recentWeek = await redis.get(`user:${userId}:engagement:week:0`);
  const previousWeek = await redis.get(`user:${userId}:engagement:week:1`);

  const recent = parseFloat(recentWeek || '0');
  const previous = parseFloat(previousWeek || '0');

  if (previous === 0) return 0;

  return (recent - previous) / previous; // -1 to +1 scale
}

async function getAuthorEngagementRate(authorId: string, db: any, redis: any): Promise<number> {
  // Проверяем кеш
  const cached = await redis.get(`author:${authorId}:er`);
  if (cached) return parseFloat(cached);

  // Вычисляем средний ER всех постов автора
  const erQuery = `
    SELECT 
      AVG(
        (COALESCE(l.likes, 0) + COALESCE(c.comments, 0) + COALESCE(s.shares, 0))::float
        / NULLIF(COALESCE(v.views, 1), 0)
      ) as avg_er
    FROM posts p
    LEFT JOIN (SELECT post_id, COUNT(*) as likes FROM post_likes GROUP BY post_id) l ON p.id = l.post_id
    LEFT JOIN (SELECT post_id, COUNT(*) as comments FROM post_comments GROUP BY post_id) c ON p.id = c.post_id
    LEFT JOIN (SELECT post_id, COUNT(*) as shares FROM post_shares GROUP BY post_id) s ON p.id = s.post_id
    LEFT JOIN (
      SELECT post_id, CAST(value AS INTEGER) as views 
      FROM redis_views 
      WHERE post_id IN (SELECT id FROM posts WHERE author_id = $1)
    ) v ON p.id = v.post_id
    WHERE p.author_id = $1
    AND p.created_at > NOW() - INTERVAL '30 days'
  `;

  const result = await db.query(erQuery, [authorId]);
  const avgER = parseFloat(result.rows[0]?.avg_er || '0');

  // Кешируем на 1 час
  await redis.setex(`author:${authorId}:er`, 3600, avgER.toString());

  return avgER;
}

function extractCategories(content: string, hashtags: string[]): string[] {
  // Простая категоризация по ключевым словам и хештегам
  const categoryKeywords: Record<string, string[]> = {
    technology: ['tech', 'programming', 'code', 'ai', 'software'],
    politics: ['politics', 'government', 'election', 'policy'],
    entertainment: ['movie', 'music', 'game', 'entertainment', 'fun'],
    sports: ['sport', 'football', 'basketball', 'soccer'],
    news: ['news', 'breaking', 'update', 'report'],
  };

  const foundCategories = new Set<string>();

  // Проверяем хештеги
  hashtags.forEach((tag) => {
    const lowerTag = tag.toLowerCase();
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some((kw) => lowerTag.includes(kw))) {
        foundCategories.add(category);
      }
    }
  });

  // Проверяем контент
  const lowerContent = (content || '').toLowerCase();
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((kw) => lowerContent.includes(kw))) {
      foundCategories.add(category);
    }
  }

  return Array.from(foundCategories);
}

