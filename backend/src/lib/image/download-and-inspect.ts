import { fileTypeFromBuffer } from 'file-type'
import sharp from 'sharp'

import { ExternalError } from '@/errors/external.error'
import { ValidationError } from '@/errors/validation.error'
import { readResponseWithLimit } from '@/lib/image/read-response-with-limit'

const MAX_BYTES = 10 * 1024 * 1024
const MAX_IMAGE_PIXELS = 40_000_000

type AllowedImageType = 'image/jpeg' | 'image/png' | 'image/webp'

const ALLOWED_IMAGE_TYPES = new Set<AllowedImageType>([
  'image/jpeg',
  'image/png',
  'image/webp',
])

type ValidatedImage = {
  buffer: Buffer
  contentType: AllowedImageType
  width: number
  height: number
  sizeBytes: number
  fileName: string
  fileNameWithoutExt: string
}

const expectedFormat = {
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const

export async function downloadAndInspectImage(
  url: string,
): Promise<ValidatedImage> {
  const controller = new AbortController()

  const timer = setTimeout(() => {
    controller.abort()
  }, 10_000)

  try {
    // TODO i |> missing piece - SSRF protection since URLs come from the app client (initially from Firecrawl) and cannot be trusted
    //  (the backend must treat them as arbitrary user-controlled URLs)
    const response = await fetch(url, {
      redirect: 'manual',
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new ExternalError('Failed to download asset')
    }

    const buffer = await readResponseWithLimit(response, MAX_BYTES)

    // Detect actual file format using binary signatures.
    const fileType = await fileTypeFromBuffer(buffer)

    if (!fileType || !ALLOWED_IMAGE_TYPES.has(fileType.mime)) {
      throw new ValidationError('Unsupported image format')
    }

    // Decode and re-encode the image.
    let data: Buffer
    let width: number
    let height: number

    try {
      const result = await sharp(buffer, {
        failOn: 'warning',
        limitInputPixels: MAX_IMAGE_PIXELS, // protects against decompression bombs
      })
        .rotate() // applies EXIF orientation
        .toBuffer({ resolveWithObject: true }) // produces a normalized image buffer rather than simply trusting the original file

      // dimensions are obtained from the actual processing result
      data = result.data
      width = result.info.width
      height = result.info.height

      // Ensure Sharp agrees with the detected format.
      if (
        result.info.format !== expectedFormat[fileType.mime as AllowedImageType]
      ) {
        throw new ValidationError('Image format mismatch')
      }

      // checking the limit of the resulting re-encoded buffer - ensures the actual buffer uploaded to Cloudinary respects the intended size limit
      if (data.length > MAX_BYTES) {
        throw new ValidationError('Processed image is too large')
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error
      }

      throw new ValidationError('Invalid or corrupted image')
    }

    const fileName = `img_${Date.now()}.${fileType.ext}`

    return {
      buffer: data,
      contentType: fileType.mime,
      sizeBytes: data.length,
      width,
      height,
      fileName,
      fileNameWithoutExt: fileName.replace(/\.[^.]+$/, ''),
    }
  } finally {
    clearTimeout(timer)
  }
}
