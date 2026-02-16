import { LocationEnum, TaskSolutionTypeEnum, TeamCreateOptionEnum, P2pFormulasType } from '../graphql/generated/schema.generated';

export const TASK_SOLUTION_TYPE: Record<TaskSolutionTypeEnum, string> = {
  GITLAB: 'Gitlab',
  PLATFORM: 'Платформа',
};

export const TASK_TEAM_OPTIONS_TYPE: Record<TeamCreateOptionEnum, string> = {
  RANDOM: 'Случайный',
  MANUAL: 'Ручной',
  ALGORITHMIC: 'Алгоритм',
};

export const TASK_LOCATION_TYPE: Record<LocationEnum, string> = {
  GLOBAL: 'Глобальная',
  CAMPUS: 'Параллель',
  STAGE: 'Класс',
};

export const P2P_FORMULAS_TYPE: Record<P2pFormulasType, string> = {
  AVG: 'Средняя',
  MAX: 'Максимальная',
  MIN: 'Минимальная',
};
