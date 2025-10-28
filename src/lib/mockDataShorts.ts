import { Short } from '../types';

export const mockShorts: Short[] = [
  {
    id: 'short-1',
    userId: '2',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400',
    caption: 'Советская эстетика в современном мире 🔴⭐',
    hashtags: ['#USSR', '#Soviet', '#Aesthetic', '#Vintage'],
    likes: 45200,
    comments: 892,
    shares: 1240,
    views: 234500,
    duration: 15,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    music: {
      title: 'Советский марш',
      artist: 'Красная армия'
    }
  },
  {
    id: 'short-2',
    userId: '3',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=400',
    caption: 'Ностальгия по СССР: архитектура и дизайн ☭',
    hashtags: ['#Architecture', '#Soviet', '#Design', '#History'],
    likes: 67800,
    comments: 1450,
    shares: 2340,
    views: 456700,
    duration: 22,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    music: {
      title: 'Катюша',
      artist: 'Народная'
    }
  },
  {
    id: 'short-3',
    userId: '4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?w=400',
    caption: 'Рецепт настоящего советского торта "Медовик" 🍰',
    hashtags: ['#Cooking', '#SovietRecipe', '#Food', '#Vintage'],
    likes: 89300,
    comments: 2120,
    shares: 4560,
    views: 678900,
    duration: 30,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    music: {
      title: 'Подмосковные вечера',
      artist: 'Пётр Лещенко'
    }
  },
  {
    id: 'short-4',
    userId: '5',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400',
    caption: 'Путешествие по местам советской славы 🚗⭐',
    hashtags: ['#Travel', '#USSR', '#History', '#Adventure'],
    likes: 123400,
    comments: 3450,
    shares: 6780,
    views: 892300,
    duration: 28,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    music: {
      title: 'Широка страна моя родная',
      artist: 'Гимн СССР'
    }
  },
  {
    id: 'short-5',
    userId: '6',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400',
    caption: 'Танцы в стиле советской эпохи 💃🕺',
    hashtags: ['#Dance', '#Soviet', '#Retro', '#Fun'],
    likes: 234500,
    comments: 4890,
    shares: 12340,
    views: 1234500,
    duration: 18,
    createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    music: {
      title: 'Калинка-Малинка',
      artist: 'Народная'
    }
  },
  {
    id: 'short-6',
    userId: '2',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400',
    caption: 'Советская музыка - лучшие хиты 🎵',
    hashtags: ['#Music', '#Soviet', '#Classics', '#Nostalgia'],
    likes: 156700,
    comments: 2340,
    shares: 5670,
    views: 567800,
    duration: 25,
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    music: {
      title: 'Смуглянка',
      artist: 'Военные песни'
    }
  },
  {
    id: 'short-7',
    userId: '3',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400',
    caption: 'История создания легендарных советских фильмов 🎬',
    hashtags: ['#Cinema', '#Soviet', '#Movies', '#History'],
    likes: 98700,
    comments: 1890,
    shares: 3450,
    views: 456700,
    duration: 35,
    createdAt: new Date(Date.now() - 60 * 60 * 60 * 1000).toISOString(),
    music: {
      title: 'День Победы',
      artist: 'Лев Лещенко'
    }
  },
  {
    id: 'short-8',
    userId: '4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1511735111819-9a3f7709049c?w=400',
    caption: 'Советский стрит-арт и граффити ☭🎨',
    hashtags: ['#Art', '#StreetArt', '#Soviet', '#Urban'],
    likes: 76500,
    comments: 1230,
    shares: 2890,
    views: 345600,
    duration: 20,
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    music: {
      title: 'Священная война',
      artist: 'Красноармейский хор'
    }
  }
];

export function getRandomShort(): Short {
  return mockShorts[Math.floor(Math.random() * mockShorts.length)];
}

export function getShortsForUser(userId: string): Short[] {
  return mockShorts.filter(short => short.userId === userId);
}
