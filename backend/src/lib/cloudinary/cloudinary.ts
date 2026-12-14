import { randomUUID } from 'node:crypto'

import { v2 as cloudinary } from 'cloudinary'

import { env } from '@/config/env'
import { ExternalError } from '@/errors/external.error'

cloudinary.config({
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
})

type UploadToCloudinaryParams = {
  buffer: Buffer
  folder: string
}

type UploadToCloudinaryReturn = {
  publicId: string
  secureUrl: string
}

export function uploadToCloudinary({
  buffer,
  folder,
}: UploadToCloudinaryParams) {
  const publicId = randomUUID()

  return new Promise<UploadToCloudinaryReturn>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'image',
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          return reject(error)
        }

        if (!result) {
          return reject(new Error('Cloudinary upload returned no result'))
        }

        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
        })
      },
    )

    stream.end(buffer)
  })
}

export function assertTrustedCloudinaryUrl(url: string): void {
  let parsedUrl: URL

  try {
    parsedUrl = new URL(url)
  } catch {
    throw new ExternalError('Invalid Cloudinary URL')
  }

  const expectedPathPrefix = `/${env.CLOUDINARY_CLOUD_NAME}/image/upload/`

  const isTrusted =
    parsedUrl.protocol === 'https:' &&
    parsedUrl.hostname === 'res.cloudinary.com' &&
    (parsedUrl.port === '' || parsedUrl.port === '443') &&
    !parsedUrl.username &&
    !parsedUrl.password &&
    parsedUrl.pathname.startsWith(expectedPathPrefix)

  if (!isTrusted) {
    throw new ExternalError('Untrusted Cloudinary URL')
  }
}

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  /* destroy() can resolve successfully while returning a result such as 'not found'.
   *
   * If strict deletion guarantees needed inspect of the returned result should be implemented.
   * */
  await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
  })
}
