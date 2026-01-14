import { ModuleExecutionType } from '../graphql/generated/schema.generated';

export const PROJECT_TYPE: Record<ModuleExecutionType, string> = {
  INDIVIDUAL: 'Индивидуальный проект',
  GROUP: 'Групповой проект',
  EXAM: 'Экзаменационный проект',
  EXAM_TEST: 'Экзаменационный тест',
  INTERNSHIP: 'Стажировка',
  LITE: '',
  SIMPLE: '',
};
