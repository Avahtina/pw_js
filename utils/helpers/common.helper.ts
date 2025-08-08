import format from 'date-fns/format';
import { ru } from 'date-fns/locale';

import { DateFormatEnum } from '../enums';
import { GeneratorHelper } from './generator.helper';

export class CommonHelper {
  /**
   * Метод для получения уникального значения.
   * В качестве входного параметра принимает «String», возвращает результат записи «String» с добавлением
   * префикса «test», постфикса «4-ех значного номера (для повышения уникальности)».
   * Пример использования: this.getUnique(faker.company.name()) // "test ОО Рога и Копыта 1234".
   * Цель применения: Генерация правдоподобных данных, исключая падение валидации.
   */
  static getUnique(value: string): string {
    return `test ${value} ${GeneratorHelper.numberStr(4)}`;
  }

  static generateCredentials(addWord = '', staticPass = true): { email: string; password: string } {
    const email = `testshaiku2${addWord}${GeneratorHelper.numberStr(8)}@gmail.com`;
    const password = staticPass ? 'Password122@' : GeneratorHelper.password();
    return { email, password };
  }

  /**
   * Метод для получения суммы объекта
   */
  static countObject(objForSum: object): number {
    let result = 0;
    for (const value of Object.values(objForSum)) {
      result += Number(value);
    }
    return result;
  }

  static getDateInFormat(date: Date, dateFormat: DateFormatEnum): string {
    return format(date, dateFormat.toString(), { locale: ru });
  }

  /**
   * Вычисляет разницу между двумя датами в формате ЧЧ:ММ
   * @param {Date} startDate - Дата начала
   * @param {Date} endDate - Дата окончания
   * @returns {string} - Разница в формате ЧЧ:ММ
   */
  static calculateTimeDifference(startDate: Date, endDate: Date): string {
    // Приводим даты к числовому значению в миллисекундах
    const differenceInMs = endDate.getTime() - startDate.getTime();

    // Преобразуем разницу в часы и минуты
    const hours = Math.floor(differenceInMs / (1000 * 60 * 60));
    const minutes = Math.floor((differenceInMs % (1000 * 60 * 60)) / (1000 * 60));

    // Форматируем строку ЧЧ:ММ
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }
}
