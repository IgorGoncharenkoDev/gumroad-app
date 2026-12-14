import { ExternalError } from '@/errors/external.error'
import { ValidationError } from '@/errors/validation.error'

export async function readResponseWithLimit(
  response: Response,
  maxBytes: number,
): Promise<Buffer> {
  const contentLength = response.headers.get('content-length')

  if (contentLength !== null) {
    const size = Number(contentLength)

    if (!Number.isFinite(size) || size < 0 || size > maxBytes) {
      throw new ValidationError('Asset is too large')
    }
  }

  if (!response.body) {
    throw new ExternalError('Image response has no body')
  }

  const reader = response.body.getReader()
  const chunks: Buffer[] = []
  let totalBytes = 0

  try {
    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      totalBytes += value.byteLength

      if (totalBytes > maxBytes) {
        throw new ValidationError('Asset is too large')
      }

      chunks.push(Buffer.from(value))
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined)
    throw error
  } finally {
    reader.releaseLock()
  }

  return Buffer.concat(chunks, totalBytes)
}