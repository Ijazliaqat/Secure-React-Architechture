import DOMPurify from 'dompurify';


export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, { USE_PROFILES: { html: true } });
}

const SAFE_URL_SCHEMES = ['http:', 'https:', 'mailto:', 'tel:'];


export function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url, window.location.origin);
    return SAFE_URL_SCHEMES.includes(parsed.protocol) ? parsed.href : '#';
  } catch {
    return '#';
  }
}
