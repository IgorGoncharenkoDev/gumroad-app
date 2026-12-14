import multer from 'multer'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

export const uploadImage = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 5,
    parts: 6,
  },
})
