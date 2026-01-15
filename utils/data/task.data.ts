import { TaskSolutionTypeEnum } from '../graphql/generated/schema.generated';

export const TASK_SOLUTION_TYPE: Record<TaskSolutionTypeEnum, string> = {
  GITLAB: 'Gitlab',
  PLATFORM: 'Платформа',
};
