const VIDEO_EXTENSIONS = [".mp4", ".webm", ".ogg", ".mov", ".m4v"];

export function isVideoMedia(url: string) {
  const value = url.trim().toLowerCase();
  if (!value) return false;
  return VIDEO_EXTENSIONS.some((ext) => value.includes(ext));
}

export function parseMediaUrls(value: string) {
  return value
    .split(/[\n,]/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getPrimaryMediaUrl(value: string) {
  return parseMediaUrls(value)[0] ?? "";
}
