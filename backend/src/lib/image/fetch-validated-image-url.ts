// handles the network-level security
import { guardedFetch } from 'guarded-fetch'

import { ExternalError } from '@/errors/external.error'
import { ValidationError } from '@/errors/validation.error'

const MAX_REDIRECTS = 3

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308])

type FetchValidatedImageUrlParams = {
  url: string
  signal: AbortSignal
}

/**
 * Validates the URL's application-level policy.
 *
 * DNS resolution and IP address validation are handled
 * separately by guarded-fetch.
 */
export function validateImageUrl(url: string): URL {
  // The native URL API handles parsing and normalization, so there is no need for regular expressions to validate the URL

  let parsedUrl: URL

  // checks against malformed input
  try {
    parsedUrl = new URL(url)
  } catch {
    throw new ValidationError('Invalid image URL')
  }

  // checks against insecure protocols
  if (parsedUrl.protocol !== 'https:') {
    throw new ValidationError('Only HTTPS URLs are allowed')
  }

  // checks against requests to arbitrary service ports
  if (parsedUrl.port && parsedUrl.port !== '443') {
    throw new ValidationError('Unsupported image URL port')
  }

  // checks against credential-based URL tricks
  if (parsedUrl.username || parsedUrl.password) {
    throw new ValidationError('URL credentials are not allowed')
  }

  // checks against incomplete URLs
  if (!parsedUrl.hostname) {
    throw new ValidationError('Image URL hostname is required')
  }

  // removes fragment	to void unnecessary URL components
  // Fragments are not sent in HTTP requests.
  parsedUrl.hash = ''

  return parsedUrl
}

export async function fetchValidatedImageUrl({
  url,
  signal,
}: FetchValidatedImageUrlParams): Promise<Response> {
  let currentUrl = validateImageUrl(url)

  // manually inspecting every redirect:
  // if any redirect points to HTTP, localhost, a private address, or a non-443 port - it is rejected
  for (let redirects = 0; ; redirects++) {
    const response = await guardedFetch(currentUrl.toString(), {
      httpsOnly: true,
      followRedirects: false,
      timeoutMs: 10_000,
      signal,
    })

    if (!REDIRECT_STATUSES.has(response.status)) {
      return response
    }

    const location = response.headers.get('location')

    // We don't need the redirect response body.
    await response.body?.cancel().catch(() => undefined)

    if (!location) {
      throw new ExternalError('Invalid image redirect')
    }

    if (redirects >= MAX_REDIRECTS) {
      throw new ExternalError('Too many image redirects')
    }

    let redirectUrl: URL

    try {
      // Supports both absolute and relative redirect URLs.
      redirectUrl = new URL(location, currentUrl)
    } catch {
      throw new ExternalError('Invalid image redirect URL')
    }

    // Every redirect must satisfy our URL policy.
    currentUrl = validateImageUrl(redirectUrl.toString())
  }
}
