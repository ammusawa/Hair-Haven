export const LIKES_STORAGE_KEY = "hair_haven_likes";

export const LIKES_UPDATED_EVENT = "hair-haven-likes-updated";

export function getLikedProductIdsFromStorage(): number[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === "number") : [];
  } catch {
    return [];
  }
}

export function getLikedCount(): number {
  return getLikedProductIdsFromStorage().length;
}

export function notifyLikesUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LIKES_UPDATED_EVENT));
}
