import { RegistrationResponse } from '../../tests-api/models';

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

  /**
   * Возвращает строку с фактическим количеством баллов и корректной формой слова "балл".
   *
   * @param {number} maxScore - Максимальное количество баллов.
   * @returns {string} - Строка в формате "{максимальное значение с правильной формой слова}".
   *
   * Пример использования:
   * getScoreLabel(5); // "5 баллов"
   * getScoreLabel(1); // "1 балл"
   */
  static getScoreLabel(maxScore: number): string {
    const text = this.getPluralByNumber(maxScore, ['балл', 'балла', 'баллов']);
    return `${maxScore} ${text}`;
  }

  /**
   * Возвращает уровень знания языка на основе максимального балла.
   *
   * @param {number} maxScore - Максимальное количество баллов.
   * @returns {string} - Строка в формате "B1".
   *
   * Пример использования:
   * getProficiencyLevelLabel(50); // "B1"
   * getProficiencyLevelLabel(81); // "C1"
   */
  static getProficiencyLevelLabel(maxScore: number): string {
    return maxScore >= 50 && maxScore <= 80 ? 'B2' : maxScore >= 81 ? 'C1' : '';
  }

  /**
   * Возвращает строку полного имени пользователя в формате lastName+firstName+middleName.
   *
   * @param {number} dataUser - RegistrationResponse ответ пользователя
   * @returns {string} - Строка с полным именем
   *
   * Пример использования:
   * getFullName(dataUser); // "Данил Сергеевич Карасюк"
   */
  static getFullName(dataUser: RegistrationResponse): string {
    return dataUser.lastName + ' ' + dataUser.firstName + ' ' + dataUser.middleName;
  }

  /**
   * Возвращает строку с инициалами пользователя в формате "Фамилия И.О."
   *
   * @param {RegistrationResponse} userData - RegistrationResponse
   * @returns {string} - Строка с инициалами
   *
   * Пример использования:
   * getShortName(userData); // "Карасюк Д.С."
   */
  static getShortName(userData: RegistrationResponse): string {
    const firstInitial = userData.firstName?.charAt(0) || '';
    const middleInitial = userData.middleName?.charAt(0) || '';
    return `${userData.lastName} ${firstInitial}. ${middleInitial}.`;
  }

  /**
   * Возвращает строку с фактическим количеством попыток и корректной формой слова "попытка".
   *
   * @param {number} attempts - Количество попыток.
   * @returns {string} - Строка в формате "{Кол-во попыток с правильной формой слова}".
   *
   * Пример использования:
   * getAttemptLabel(5); // "5 попыток"
   * getAttemptLabel(1); // "1 попытка"
   */
  static getAttemptLabel(attempts: number): string {
    const text = this.getPluralByNumber(attempts, ['попытка', 'попытки', 'попыток']);
    return `${attempts} ${text}`;
  }

  /**
   * Возвращает строку с фактическим количеством попыток и корректной формой слова "обучающийся".
   *
   * @param {number} students - Количество обучающийся.
   * @returns {string} - Строка в формате "{Кол-во попыток с правильной формой слова}".
   *
   * Пример использования:
   * getAttemptLabel(5); // "5 обучающихся"
   * getAttemptLabel(1); // "1 обучающийся"
   */
  static getStudentLabel(students: number): string {
    const text = this.getPluralByNumber(students, ['обучающийся', 'обучающихся', 'обучающихся']);
    return `${students} ${text}`;
  }
}
