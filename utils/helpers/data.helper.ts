/**
 * Класс для управления данными дял тестов (символьные и тд проверки, проверка массивов)
 */
export class DataHelper {
  static getRandomEnumValue<T extends { [key: string]: string | number }>(enumObj: T): T[keyof T] {
    const enumValues = Object.values(enumObj) as T[keyof T][];
    const randomIndex = Math.floor(Math.random() * enumValues.length);
    return enumValues[randomIndex];
  }

  static getRandomElement<T>(data: T[]): T {
    const randomIndex = Math.floor(Math.random() * data.length);
    return data[randomIndex];
  }

  static getElementByProperty<T, K extends keyof T>(data: T[], key: K, value: T[K]): T {
    const result = data.find(item => item[key] === value);
    if (!result) {
      throw new Error(`Element with ${String(key)} = ${value} not found`);
    }
    return result;
  }

  static getAllExceptByProperty<T, K extends keyof T>(data: T[], key: K, value: T[K]): T[] {
    return data.filter(item => item[key] !== value);
  }

  /**
   * Возвращает корректную форму слова в зависимости от числительного.
   *
   * @param {number} num - Число, для которого необходимо определить форму.
   * @param {string[]} variants - Массив из трёх вариантов слова в порядке:
   *                             ["единичная форма", "множественная (2-4)", "множественная (5 и более)"].
   * @returns {string} - Соответствующая форма слова.
   *
   * Пример использования: getPluralByNumber(1, ["яблоко", "яблока", "яблок"]); // "яблоко"
   */
  static getPluralByNumber = (num: number, variants: string[]): string => {
    let n = Math.abs(num);

    n %= 100;
    if (n >= 5 && n <= 20) {
      return variants[2];
    }

    n %= 10;
    if (n === 1) {
      return variants[0];
    }

    if (n >= 2 && n <= 4) {
      return variants[1];
    }

    return variants[2];
  };

}
