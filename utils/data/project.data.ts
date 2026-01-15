import { ModuleExecutionType, ScopeEnum } from '../graphql/generated/schema.generated';

export const PROJECT_TYPE: Record<ModuleExecutionType, string> = {
  INDIVIDUAL: 'Индивидуальный проект',
  GROUP: 'Групповой проект',
  EXAM: 'Экзаменационный проект',
  EXAM_TEST: 'Экзаменационный тест',
  INTERNSHIP: 'Стажировка',
  LITE: '',
  SIMPLE: '',
};

export const SCOPE_LEVEL_TYPE: Record<ScopeEnum, string> = {
  GLOBAL: 'Глобальный',
  PRIVATE: 'Персональный',
  CUSTOM: '',
};
