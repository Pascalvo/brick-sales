export function toHttpsUrl(url: string): string {
  return url.startsWith("//") ? `https:${url}` : url;
}
