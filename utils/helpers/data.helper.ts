/**
 * Класс для управления данными дял тестов (символьные и тд проверки, проверка массивов)
 */
export class DataHelper {
  static getRandomEnumValue<T extends Record<string, string | number>>(enumObj: T, exclude: T[keyof T][] = []): T[keyof T] {
    const values = (Object.values(enumObj) as T[keyof T][]).filter((v) => !exclude.includes(v));

    return values[Math.floor(Math.random() * values.length)];
  }

  static getRandomElement<T>(data: T[]): T {
    const randomIndex = Math.floor(Math.random() * data.length);
    return data[randomIndex];
  }

  static getElementByProperty<T, K extends keyof T>(data: T[], key: K, value: T[K]): T {
    const result = data.find((item) => item[key] === value);
    if (!result) {
      throw new Error(`Element with ${String(key)} = ${value} not found`);
    }
    return result;
  }

  static getAllExceptByProperty<T, K extends keyof T>(data: T[], key: K, value: T[K]): T[] {
    return data.filter((item) => item[key] !== value);
  }
}
