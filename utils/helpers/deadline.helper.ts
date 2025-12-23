import { DeadlineType, GlobalCourseGoalInput, TaskMetaInput } from '../graphql/generated/schema.generated';

/**
 * Методика расчета параметров дедлайна
 * https://confluence.21-school.ru/pages/viewpage.action?pageId=371187606
 */
export class DeadlineHelper {
  /**
   * Метод для расчета периода выполнения дедлайна на проект
   */
  static getProjectDeadlineDays(globalCourseGoal: GlobalCourseGoalInput, tasksMeta: TaskMetaInput): number {
    // A = Либо значение в ячейке "Время на регистрацию в днях", либо 1 день, если поле не заполнено.
    const A = globalCourseGoal.signUpFrom == null ? 1 : globalCourseGoal.signUpFrom;
    // B = Либо значение в ячейке "Время на начало выполнения в днях", либо 0 дней, если поле не заполнено.
    const B = globalCourseGoal.beginFrom == null ? 0 : globalCourseGoal.beginFrom;
    // C = Либо значение в ячейке "Время на проверку в днях", либо 2 дня, если поле не заполнено.
    const C = globalCourseGoal.checkFrom == null ? 2 : globalCourseGoal.checkFrom;
    // H = Либо значение в ячейке "Время выполнения в часах", либо значение из трудозатрат на проект, если поле не заполнено.
    const H =
      globalCourseGoal.projectHours == null
        ? this.convertHoursToDays(tasksMeta.laboriousness)
        : this.convertHoursToDays(globalCourseGoal.projectHours);

    // X = A+B+C+(H*0,34); (H*0,34) - результат округлить до целого числа в большую сторону.
    return Math.ceil(A + B + C + H * 0.34);
  }

  /**
   * Метод для расчета периода выполнения дедлайна на курс
   */
  static getCourseDeadlineDays(pairs: { project: GlobalCourseGoalInput; task: TaskMetaInput }[]): number {
    // Z = X(1)+X(2)+X(3)+.....X(n), то есть сумма всех дней по проектам внутри курса
    return Math.ceil(pairs.reduce((totalSum, { project, task }) => totalSum + this.getProjectDeadlineDays(project, task), 0));
  }

  /**
   * Метод для расчета дней продления дедлайна
   */
  static getDeadlineShiftDays(deadlineDays: number): number {
    // 10% от X c округлением в большую сторону до целого дня
    return Math.ceil(deadlineDays / 10);
  }

  /**
   * Метод для получения лейбла по DeadlineType
   */
  static getTypeLabel(type: DeadlineType): string {
    const deadlineTypeLabels: Record<DeadlineType, string> = {
      [DeadlineType.COURSE]: 'Курс',
      [DeadlineType.PROJECT]: 'Проект',
      [DeadlineType.NO_DEADLINE]: '',
    };

    return deadlineTypeLabels[type];
  }

  /**
   * Конвертирует часы в минимальное количество полных дней.
   * 1-24 часа = 1 день, 25-48 часов = 2 дня и т.д.
   */
  private static convertHoursToDays(hours: number): number {
    const HOURS_PER_DAY = 24;
    return Math.ceil(hours / HOURS_PER_DAY);
  }
}
