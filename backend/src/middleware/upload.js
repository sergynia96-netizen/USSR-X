// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Multer Upload Middleware                                       ║
// ║              Middleware для обработки multipart/form-data                    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import multer from 'multer';

// 1. Храним файл в ОЗУ (RAM) вместо диска
const storage = multer.memoryStorage();

// 2. Фильтр файлов (принимаем только изображения)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Неверный тип файла! Разрешены только изображения.'), false);
  }
};

export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 👈 Лимит 10 MB
  },
  fileFilter: fileFilter
});

