export class DictionaryCache {
  private cache: Map<string, unknown> = new Map();

  set<T>(key: string, value: T): T {
    this.cache.set(key, value);
    return value;
  }

  get<T>(key: string): T | undefined {
    const value = this.cache.get(key);
    return value as T | undefined;
  }
}
