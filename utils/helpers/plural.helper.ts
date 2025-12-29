/**
 * Класс для преобразования слова в корректную форму в зависимости от числительного
 */
export class PluralHelper {
  /**
   * Возвращает строку с фактическим количеством попыток и корректной формой слова "курс".
   *
   * @param {number} courses - Количество курсов.
   * @returns {string} - Строка в формате "{Кол-во курсов с правильной формой слова}".
   *
   * Пример использования:
   * getCourseLabel(5); // "5 курсов"
   * getCourseLabel(1); // "1 курс"
   */
  static getCourseLabel(courses: number): string {
    const text = this.getPluralByNumber(courses, ['курс', 'курса', 'курсов']);
    return `${courses} ${text}`;
  }

  /**
   * Возвращает строку с фактическим количеством попыток и корректной формой слова "проект".
   *
   * @param {number} projects - Количество проектов.
   * @returns {string} - Строка в формате "{Кол-во проектов с правильной формой слова}".
   *
   * Пример использования:
   * getProjectLabel(5); // "5 проектов"
   * getProjectLabel(1); // "1 проект"
   */
  static getProjectLabel(projects: number): string {
    const text = this.getPluralByNumber(projects, ['проект', 'проекта', 'проектов']);
    return `${projects} ${text}`;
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
  private static getPluralByNumber = (num: number, variants: string[]): string => {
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
