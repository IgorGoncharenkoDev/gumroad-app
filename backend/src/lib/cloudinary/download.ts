// instructs Cloudinary to deliver the asset as an attachment rather than displaying it inline
// (for URLs without transformations)
export function toAttachmentUrl(url: string): string {
  const parsedUrl = new URL(url)

  parsedUrl.pathname = parsedUrl.pathname.replace(
    '/image/upload/',
    '/image/upload/fl_attachment/',
  )

  return parsedUrl.toString()
}