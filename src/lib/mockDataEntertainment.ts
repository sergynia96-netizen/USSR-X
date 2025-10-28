import { Track, Playlist, RadioStation, Video, MarketplaceListing, MarketplaceCategory, SubscriptionPlan } from '../types';

// Music Mock Data

export const mockTracks: Track[] = [
  {
    id: '1',
    title: 'Гимн СССР',
    artist: 'Хор им. Александрова',
    album: 'Советские песни',
    duration: 208,
    coverUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400',
    audioUrl: '/audio/hymn.mp3',
    genre: 'Патриотическая',
    releaseYear: 1944,
    playsCount: 152340,
    sovietClassification: 'Революционная',
    uploaderId: '1',
    createdAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    title: 'Катюша',
    artist: 'Лидия Русланова',
    album: 'Военные песни',
    duration: 182,
    coverUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400',
    audioUrl: '/audio/katyusha.mp3',
    genre: 'Военная',
    releaseYear: 1938,
    playsCount: 98765,
    sovietClassification: 'Военная',
    uploaderId: '2',
    createdAt: '2024-01-14T10:00:00Z'
  },
  {
    id: '3',
    title: 'Полюшко-поле',
    artist: 'Леонид Утёсов',
    album: 'Народные мелодии',
    duration: 195,
    coverUrl: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400',
    audioUrl: '/audio/polyushko.mp3',
    genre: 'Народная',
    releaseYear: 1934,
    playsCount: 87654,
    sovietClassification: 'Народная',
    uploaderId: '1',
    createdAt: '2024-01-13T10:00:00Z'
  },
  {
    id: '4',
    title: 'Темная ночь',
    artist: 'Марк Бернес',
    album: 'Военные баллады',
    duration: 175,
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
    audioUrl: '/audio/dark-night.mp3',
    genre: 'Военная',
    releaseYear: 1943,
    playsCount: 76543,
    sovietClassification: 'Военная',
    uploaderId: '3',
    createdAt: '2024-01-12T10:00:00Z'
  },
  {
    id: '5',
    title: 'Широка страна моя родная',
    artist: 'Георгий Виноградов',
    album: 'Песни о Родине',
    duration: 198,
    coverUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400',
    audioUrl: '/audio/wide-country.mp3',
    genre: 'Патриотическая',
    releaseYear: 1936,
    playsCount: 65432,
    sovietClassification: 'Революционная',
    uploaderId: '2',
    createdAt: '2024-01-11T10:00:00Z'
  },
  {
    id: '6',
    title: 'Смуглянка',
    artist: 'Ансамбль Александрова',
    album: 'Военные марши',
    duration: 167,
    coverUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400',
    audioUrl: '/audio/smuglyanka.mp3',
    genre: 'Военная',
    releaseYear: 1944,
    playsCount: 54321,
    sovietClassification: 'Военная',
    uploaderId: '1',
    createdAt: '2024-01-10T10:00:00Z'
  }
];

export const mockPlaylists: Playlist[] = [
  {
    id: '1',
    name: 'Лучшее из СССР',
    description: 'Золотая коллекция советских песен',
    coverUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400',
    isPublic: true,
    userId: '1',
    trackIds: ['1', '2', '3', '5'],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  {
    id: '2',
    name: 'Военные песни',
    description: 'Песни военных лет',
    coverUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400',
    isPublic: true,
    userId: '1',
    trackIds: ['2', '4', '6'],
    createdAt: '2024-01-14T10:00:00Z',
    updatedAt: '2024-01-18T10:00:00Z'
  }
];

export const mockRadioStations: RadioStation[] = [
  {
    id: '1',
    name: 'Радио СССР',
    description: 'Круглосуточное вещание советской музыки',
    streamUrl: 'https://stream.radio.ussr',
    logoUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=300',
    genre: 'Ретро',
    listenersCount: 5432
  },
  {
    id: '2',
    name: 'Пионерская Волна',
    description: 'Комсомольские и пионерские песни',
    streamUrl: 'https://stream.pioneer.fm',
    logoUrl: 'https://images.unsplash.com/photo-1487537708283-3b8464e8e383?w=300',
    genre: 'Детская',
    listenersCount: 2341
  },
  {
    id: '3',
    name: 'Военное Радио',
    description: 'Песни о войне и победе',
    streamUrl: 'https://stream.military.fm',
    logoUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=300',
    genre: 'Военная',
    listenersCount: 3456
  }
];

// Video Mock Data

export const mockVideos: Video[] = [
  {
    id: '1',
    title: 'Покорение космоса - Юрий Гагарин',
    description: 'Документальный фильм о первом полете человека в космос',
    thumbnailUrl: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=600',
    videoUrl: '/video/gagarin.mp4',
    duration: 3600,
    viewsCount: 245678,
    likesCount: 12340,
    dislikesCount: 234,
    category: 'Хроника',
    tags: ['космос', 'Гагарин', 'история'],
    isFeatured: true,
    uploaderId: '1',
    createdAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    title: 'Строительство БАМа',
    description: 'Хроника строительства Байкало-Амурской магистрали',
    thumbnailUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600',
    videoUrl: '/video/bam.mp4',
    duration: 2700,
    viewsCount: 123456,
    likesCount: 6789,
    dislikesCount: 123,
    category: 'Документальное',
    tags: ['БАМ', 'строительство', 'история'],
    isFeatured: false,
    uploaderId: '2',
    createdAt: '2024-01-14T10:00:00Z'
  },
  {
    id: '3',
    title: 'Советский спорт: Олимпиада-80',
    description: 'Лучшие моменты Московской Олимпиады',
    thumbnailUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600',
    videoUrl: '/video/olympic.mp4',
    duration: 1800,
    viewsCount: 98765,
    likesCount: 5432,
    dislikesCount: 89,
    category: 'Спорт',
    tags: ['олимпиада', 'спорт', '1980'],
    isFeatured: true,
    uploaderId: '3',
    createdAt: '2024-01-13T10:00:00Z'
  },
  {
    id: '4',
    title: 'Ирония судьбы',
    description: 'Культовый новогодний фильм',
    thumbnailUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600',
    videoUrl: '/video/irony.mp4',
    duration: 7200,
    viewsCount: 345678,
    likesCount: 23456,
    dislikesCount: 345,
    category: 'Художественное',
    tags: ['кино', 'классика', 'новый год'],
    isFeatured: true,
    uploaderId: '1',
    createdAt: '2024-01-12T10:00:00Z'
  },
  {
    id: '5',
    title: 'Наука и техника СССР',
    description: 'Достижения советской науки',
    thumbnailUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600',
    videoUrl: '/video/science.mp4',
    duration: 2400,
    viewsCount: 67890,
    likesCount: 3456,
    dislikesCount: 67,
    category: 'Образование',
    tags: ['наука', 'техника', 'образование'],
    isFeatured: false,
    uploaderId: '2',
    createdAt: '2024-01-11T10:00:00Z'
  }
];

// Marketplace Mock Data

export const mockMarketplaceCategories: MarketplaceCategory[] = [
  { id: '1', name: 'Электроника', icon: '📱', listingsCount: 234 },
  { id: '2', name: 'Одежда и обувь', icon: '👔', listingsCount: 567 },
  { id: '3', name: 'Мебель', icon: '🛋️', listingsCount: 123 },
  { id: '4', name: 'Транспорт', icon: '🚗', listingsCount: 345 },
  { id: '5', name: 'Недвижимость', icon: '🏠', listingsCount: 89 },
  { id: '6', name: 'Книги и журналы', icon: '📚', listingsCount: 456 },
  { id: '7', name: 'Коллекционирование', icon: '🎖️', listingsCount: 178 },
  { id: '8', name: 'Услуги', icon: '🔧', listingsCount: 267 }
];

export const mockMarketplaceListings: MarketplaceListing[] = [
  {
    id: '1',
    title: 'Советский радиоприемник "Спидола"',
    description: 'Рабочий радиоприемник в отличном состоянии. Латвийское радио "Спидола-230". Год выпуска 1978. Все диапазоны работают.',
    price: 5000,
    currency: 'RUB',
    categoryId: '1',
    listingType: 'sale',
    condition: 'used',
    photos: [
      'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=600',
      'https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=600'
    ],
    locationCity: 'Москва',
    locationAddress: 'Красная площадь',
    status: 'active',
    isFeatured: true,
    viewsCount: 234,
    sellerId: '1',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  {
    id: '2',
    title: 'Телевизор "Рубин"',
    description: 'Цветной телевизор "Рубин Ц-382". Отличное изображение. Есть небольшие царапины на корпусе.',
    price: 3500,
    currency: 'RUB',
    categoryId: '1',
    listingType: 'sale',
    condition: 'used',
    photos: [
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600'
    ],
    locationCity: 'Санкт-Петербург',
    status: 'active',
    isFeatured: false,
    viewsCount: 156,
    sellerId: '2',
    createdAt: '2024-01-19T10:00:00Z',
    updatedAt: '2024-01-19T10:00:00Z'
  },
  {
    id: '3',
    title: 'Коллекция значков СССР',
    description: 'Большая коллекция советских значков. Более 200 штук. Редкие экземпляры.',
    price: 15000,
    currency: 'RUB',
    categoryId: '7',
    listingType: 'sale',
    condition: 'used',
    photos: [
      'https://images.unsplash.com/photo-1629367494173-c78a56567877?w=600'
    ],
    locationCity: 'Казань',
    status: 'active',
    isFeatured: true,
    viewsCount: 345,
    sellerId: '3',
    createdAt: '2024-01-18T10:00:00Z',
    updatedAt: '2024-01-18T10:00:00Z'
  },
  {
    id: '4',
    title: 'Советская мебельная стенка',
    description: 'Мебельная стенка из 70-х годов. 5 секций. Дерево. Состояние хорошее.',
    price: 25000,
    currency: 'RUB',
    categoryId: '3',
    listingType: 'sale',
    condition: 'used',
    photos: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600',
      'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=600'
    ],
    locationCity: 'Москва',
    status: 'active',
    isFeatured: false,
    viewsCount: 189,
    sellerId: '1',
    createdAt: '2024-01-17T10:00:00Z',
    updatedAt: '2024-01-17T10:00:00Z'
  },
  {
    id: '5',
    title: 'Запорожец ЗАЗ-968М',
    description: 'Культовый советский автомобиль. 1989 год. Требует реставрации. Документы в порядке.',
    price: 120000,
    currency: 'RUB',
    categoryId: '4',
    listingType: 'sale',
    condition: 'used',
    photos: [
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600'
    ],
    locationCity: 'Новосибирск',
    status: 'active',
    isFeatured: true,
    viewsCount: 567,
    sellerId: '2',
    createdAt: '2024-01-16T10:00:00Z',
    updatedAt: '2024-01-16T10:00:00Z'
  },
  {
    id: '6',
    title: 'Пластинки виниловые СССР',
    description: 'Коллекция из 50 виниловых пластинок. Советская эстрада, рок, классика.',
    price: 8000,
    currency: 'RUB',
    categoryId: '7',
    listingType: 'sale',
    condition: 'used',
    photos: [
      'https://images.unsplash.com/photo-1603048719539-9ecb4aa395e3?w=600'
    ],
    locationCity: 'Екатеринбург',
    status: 'active',
    isFeatured: false,
    viewsCount: 234,
    sellerId: '3',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  }
];

// Subscription Plans Mock Data

export const mockSubscriptionPlans: SubscriptionPlan[] = [
  {
    id: '1',
    name: 'Товарищ Базовый',
    description: 'Для начинающих революционеров',
    priceMonthly: 199,
    features: [
      'Без рекламы',
      '5 ГБ хранилища',
      'До 10 плейлистов',
      'Качество музыки HD'
    ],
    maxStorageGB: 5,
    maxPlaylists: 10,
    canUploadVideo: false,
    noAds: true,
    prioritySupport: false,
    isActive: true
  },
  {
    id: '2',
    name: 'Товарищ Премиум',
    description: 'Для активных строителей коммунизма',
    priceMonthly: 399,
    priceYearly: 3990,
    features: [
      'Без рекламы',
      '50 ГБ хранилища',
      'Безлимит плейлистов',
      'Качество музыки HD+',
      'Загрузка видео до 1 часа',
      'Приоритетная поддержка',
      'Эксклюзивный значок'
    ],
    maxStorageGB: 50,
    canUploadVideo: true,
    noAds: true,
    prioritySupport: true,
    isActive: true
  },
  {
    id: '3',
    name: 'Товарищ Генсек',
    description: 'Для лидеров партии',
    priceMonthly: 799,
    priceYearly: 7990,
    features: [
      'Все возможности Премиум',
      '500 ГБ хранилища',
      'Загрузка видео без ограничений',
      'Персональная поддержка 24/7',
      'Золотой значок Генсека',
      'Доступ к закрытым сообществам',
      'Участие в бета-тестах',
      'Промокоды для друзей'
    ],
    maxStorageGB: 500,
    canUploadVideo: true,
    noAds: true,
    prioritySupport: true,
    isActive: true
  }
];
