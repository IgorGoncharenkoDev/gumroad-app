// instructs Cloudinary to deliver the asset as an attachment rather than displaying it inline
// (for URLs without transformations)
export function toAttachmentUrl(url: string) {
  return url.includes('/upload/')
  	? url.replace('/upload/', '/upload/fl_attachment/')
    : url
}