import { AttemptCountingFormulaEnum, CourseType, DeadlineType } from '../graphql/generated/schema.generated';

export const ATTEMPT_COUNT_FORMULA: Record<AttemptCountingFormulaEnum, string> = {
  LAST: 'Последняя',
  MAX: 'Максимальная',
  MIN: 'Минимальная',
  AVERAGE: 'Среднее',
};

export const COURSE_TYPE: Record<CourseType, string> = {
  MARATHON: 'Марафон',
  INTENSIVE: 'Интенсив',
  MODULE_PROJECT: 'Модульный проект',
  SEPARATE_PROJECTS: 'Самостоятельные проекты',
};

export const DEADLINE_TYPE: Record<DeadlineType, string> = {
  COURSE: 'На курс',
  PROJECT: 'На проект',
  NO_DEADLINE: 'Без дедлайна',
};
