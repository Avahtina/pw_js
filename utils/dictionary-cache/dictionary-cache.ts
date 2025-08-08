// ToDo кэш необходимо настроить во время 2ой итерации и внедрить по готовности справочников так как сейчас они реализовны хардкодом
export class DictionaryCache {
  cache: Map<string, any> = new Map();

  set<T>(key: string, value: T): T {
    this.cache.set(key, value);
    return value;
  }

  get<T>(key: string): T | undefined {
    return this.cache.get(key);
  }
}
