import { faker } from '@faker-js/faker';

faker.locale = 'ru';

export class GeneratorHelper {
  /**
   * **Метод для генерации uuid **
   * Пример: this.uuid(); // => "89bd9d8d-69a6-474e-8f46-7cc8796ed151"
   */
  static uuid(): string {
    return faker.datatype.uuid();
  }

  /**
   * **Метод для генерации номера телефона в формате «+7(###)-###-##-##»**
   * Пример: this.phoneNumber(); // +7(999)-123-45-67
   */
  static phoneNumber = (): string => faker.phone.number('+7(###)-###-##-##');

  /**
   * **Метод для массива чисел**
   * В качестве входного параметра передается размер массива, и необходимое кол-во символов (по умолчанию 100).
   * Возвращает массив чисел в заданном количестве с указанным кол-во символов.
   * Пример: this.arrayNumbers(4); // [34, 43 , 65, 12]
   */
  static arrayNumbers(arrayLength: number, numberLength = 100): number[] {
    return Array.from({ length: arrayLength }, () => this.rangeNumber(0, numberLength));
  }

  /**
   * **Метод для генерации числа**
   * В качестве входного парраметра передается необходимое кол-во символов на выходе.
   * Возвращает строковое число произвольно заданной длины.
   * Пример: this.numberStr(5); // 48172
   */
  static numberStr(length: number): string {
    return faker.random.numeric(length);
  }

  /**
   * **Метод для генерации числа с указанием диапазона**
   * В качестве входного парраметра передается минимальное/максимальное значение диапазона и опционально число с плавающей запятой.
   * Возвращает произвольно строковое число в рамках заданного диапазона или при указании precision число с плавающей запятой.
   * Пример: this.rangeNumber(2 , 6); // 3
   * Пример: this.rangeNumber(2 , 6, 0.01); // 5.45
   */
  static rangeNumber(min: number, max: number, precision = 1): number {
    return faker.datatype.number({ min: min, max: max, precision: precision });
  }

  /**
   * **Метод для генерации имени**
   * Пример: this.firstName(); // Brando
   */
  static firstName(): string {
    return faker.name.firstName();
  }

  /**
   * **Метод для генерации фамилии**
   * Пример: this.lastName(); // Hackett
   */
  static lastName(): string {
    return faker.name.lastName();
  }

  /**
   * **Метод для генерации отчества**
   * Пример: this.middleName(); // Kyle
   */
  static middleName(): string {
    return faker.name.middleName();
  }

  /**
   * **Метод для генерации адреса электронной почты**
   * Пример: this.testEmail(); // test37050173@edutoria-qa.ru
   */
  static email(): string {
    return `test${this.numberStr(8)}@edutoria-qa.ru`;
  }

  /**
   * **Метод для генерации пароля**
   * Соответствует формату «Должен содержать не менее 12 символов,
   * буквы латинского алфавита (a–z и A–Z), цифры (0–9). Не используйте пробел в пароле.».
   * Пример: this.password(); // 43@R412wbwii
   */
  static password(): string {
    const extraChars = '!#$%&()*+,-./:;<=>?@[]^_{|}~';
    const password = `${this.numberStr(2)}${extraChars[Math.floor(Math.random() * extraChars.length)]}`;
    return faker.internet.password(10, false, /[a-zA-Z0-9]/) + password;
  }

  /**
   * **Метод для генерации слов с указанием кол-ва слов**
   * В качестве входного параметра передается необходимое «кол-во» слов для последующей генерации.
   * Пример: this.words(2); // female набережная
   */
  static words(count: number): string {
    return faker.random.words(count);
  }

  /**
   * **Метод для генерации слова заданной длины**
   * В качестве входного параметра передается необходимое «кол-во» символов в слове.
   * Пример: this.word(6); // модели
   */
  static word(count: number): string {
    return faker.lorem.word(count);
  }

  /**
   * **Метод для генерации названия профессии**
   * Пример: this.jobTitle(); // Главный страховой консультант
   */
  static jobTitle(): string {
    return faker.name.jobTitle();
  }

  /**
   * **Метод для генерации названия кода цвета**
   * Пример: this.colorRgb(); // #861BE3
   */
  static colorRgb(): string {
    return faker.color.rgb({ prefix: '#', casing: 'upper' });
  }

  /**
   * **Метод для генерации имени продукта**
   * Пример: this.productName(); // Невероятный Неодимовый Кулон
   */
  static productName(): string {
    return faker.commerce.productName();
  }

  /**
   * **Метод для генерации наименования компании**
   * Пример: this.companyName(); // ООО ПромРусЛимитед
   */
  static companyName(): string {
    return faker.company.name();
  }

  /**
   * **Метод для генерации суффикса компании**
   * Пример: this.companySuffix(); // Лимитед
   */
  static companySuffix(): string {
    return faker.company.companySuffix();
  }

  /**
   * Метод для генерации даты с входными параметрами «Месяц/День/Год/Час/Минуты»
   */
  static date({ month = 0, day = 0, year = 0, hours = 0, minutes = 0 } = {}): Date {
    const date = new Date();
    date.setDate(date.getDate() + day);
    date.setMonth(date.getMonth() + month);
    date.setFullYear(date.getFullYear() + year);
    date.setHours(date.getHours() + hours);
    date.setMinutes(date.getMinutes() + minutes);
    return date;
  }

  /**
   * Генерирует случайное булевое значение
   * @return {boolean} - Случайное значение true или false
   */
  static getRandomBoolean(): boolean {
    return Math.random() < 0.5; // Генерирует true с вероятностью 50%
  }

  /**
   * **Метод для генерации параграфов**
   * В качестве входного параметра передается необходимое «кол-во»
   * параграфов для последующей генерации, по умолчанию установлено значение  «3»
   * Пример: this.paragraph(1); // Прогресса укрепления важные нас. Интересный активности мира.
   */
  static paragraph(sentenceCount = 3): string {
    return faker.lorem.paragraph(sentenceCount);
  }

  /**
   * **Метод для генерации ссылки**
   * Пример: this.url(); // http://fuzzy-pinkie.net
   */
  static url(): string {
    return faker.internet.url();
  }

  /**
   * **Метод для генерации адреса проживания**
   * По умолчанию указано булевое значение «true» - будет сгенерирован полный адрес.
   * В противном случае он просто сгенерирует почтовый адрес.
   * Пример: this.streetAddress(); // площадь Крестьянская, 655 кв. 049
   */
  static streetAddress(useFullAddress = true): string {
    return faker.address.streetAddress(useFullAddress);
  }

  /**
   * **Метод для генерации валидного ИНН**
   * Пример: this.INN(true); // 599638990853
   */
  static INN(physicalPerson: boolean): string {
    if (physicalPerson) {
      let res = this.numberStr(10);
      res += this.getCheckDigits(res, [7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
      return res + this.getCheckDigits(res, [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
    } else {
      const res = this.numberStr(9);
      return res + this.getCheckDigits(res, [2, 4, 10, 3, 5, 9, 4, 6, 8]);
    }
  }

  /**
   * **Метод для генерации валидного СНИЛС**
   * Пример: this.SNILS(); // 58510893922
   */
  static SNILS(): string {
    const rnd = this.numberStr(9);
    const num = this.leftPad(rnd, 9, '0');

    let sum = num
      .split('')
      .map((val: string, i: number) => parseInt(val, 10) * (9 - i))
      .reduce((a: number, b: number) => a + b);

    if (sum > 101) {
      sum = sum % 101;
    }

    const checkSum = sum === 100 || sum === 101 ? '00' : this.leftPad('' + sum, 2, '0');
    return num + checkSum;
  }

  /**
   * **Метод для генерации валидного ОГРН**
   * Пример: this.OGRN(); // 2091579830967
   */
  static OGRN(): string {
    function zeros(str: string, lng: number): string {
      const realLength = str.length;
      if (realLength < lng) {
        for (let i = 0; i < lng - realLength; i++) {
          str = '0' + str;
        }
      }
      return str;
    }

    const signType = String(Math.floor(Math.random() * 9 + 1));
    const year = zeros(String(Math.floor(Math.random() * 16 + 1)), 2);
    const region = zeros(String(Math.floor(Math.random() * 92 + 1)), 2);
    const inspection = zeros(String(Math.floor(Math.random() * 99 + 1)), 2);
    const id = zeros(String(Math.floor(Math.random() * 99999 + 1)), 5);
    let resultOGRN = signType + year + region + inspection + id;
    let checksum = (parseInt(resultOGRN, 10) % 11) % 10;
    if (checksum === 10) {
      checksum = 0;
    }
    resultOGRN = resultOGRN + checksum;
    return resultOGRN;
  }

  /**
   * **Метод для генерации валидного ОКПО**
   * флаг isIndividualEntrepreneur отвечает за длину ОКПО, true - 9, false - 7
   * Пример: this.OKPO(); // 0102818886
   */
  static OKPO(isIndividualEntrepreneur: boolean): string {
    const WEIGHT_DIVIDER = 11;
    const weightsStartValues = {
      FIRST: 1,
      SECOND: 3,
    };
    const CHECKSUM_DIVIDER = 11;
    const BAD_CHECKSUM = 10;

    function okpoCheckSum(val: string, start: number): number {
      let sum = 0;
      let weight = start;
      const len = val.length;

      for (let i = 0; i < len; i++, weight++) {
        weight %= WEIGHT_DIVIDER;
        if (weight === 0) {
          weight++;
        }
        sum += parseInt(val.charAt(i), 10) * weight;
      }
      return sum % CHECKSUM_DIVIDER;
    }

    function generateValue(isIE: boolean): string {
      const desiredLength = isIE ? 9 : 7;
      // eslint-disable-next-line @typescript-eslint/no-shadow
      let value: string = Math.round(Math.random() * Math.pow(10, desiredLength)).toString();

      if (value.length < desiredLength) {
        while (value.length < desiredLength) {
          value = '0' + value;
        }
      }
      return value;
    }

    const value = generateValue(isIndividualEntrepreneur);
    let checksum = okpoCheckSum(value, weightsStartValues.FIRST);

    if (checksum === BAD_CHECKSUM) {
      checksum = okpoCheckSum(value, weightsStartValues.SECOND);
    }
    if (checksum === BAD_CHECKSUM) {
      checksum = 0;
    }
    return value + checksum;
  }

  /**
   * Приватный метод для получения контрольной суммы ИНН
   */
  private static getCheckDigits(val: string, weightCoefficient: number[]): string {
    let sum = 0;
    for (let i = 0; i < val.length; i++) {
      sum += +val[i] * weightCoefficient[i];
    }
    return String((sum % 11) % 10);
  }

  /**
   * Приватный метод для подсчета контрольной суммы СНИЛС
   */
  private static leftPad(str: string, len: number, ch: string | undefined): string {
    const length = len - str.length + 1;
    return length > 0 ? new Array(length).join(ch) + str : str;
  }
}
