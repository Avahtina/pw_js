import { LocationEnum, TaskSolutionTypeEnum, TeamCreateOptionEnum } from '../graphql/generated/schema.generated';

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
