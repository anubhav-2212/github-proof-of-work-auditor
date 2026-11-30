/**
 * In-memory high performance cache with TTL and key-based invalidation.
 * Designed to cache GitHub trees and file contents keyed by immutable `owner/repo@commitSha`.
 */
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class CacheService {
  private cache = new Map<string, CacheEntry<unknown>>();

  /**
   * Retrieves a cached value if present and unexpired.
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Stores a value in the cache with a time-to-live in seconds (default: 1 hour).
   */
  set<T>(key: string, value: T, ttlSeconds = 3600): void {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  /**
   * Retrieves or computes a value (Cache-Aside pattern).
   */
  async getOrSet<T>(key: string, computeFn: () => Promise<T>, ttlSeconds = 3600): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const freshValue = await computeFn();
    this.set(key, freshValue, ttlSeconds);
    return freshValue;
  }

  /**
   * Clears all cache entries.
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Total number of cached items.
   */
  size(): number {
    return this.cache.size;
  }
}

// Global cache singleton
export const globalCache = new CacheService();
