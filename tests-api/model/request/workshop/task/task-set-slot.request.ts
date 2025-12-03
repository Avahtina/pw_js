import { TaskIntoSlotInput, TaskSetSlotInput } from '../../../../../utils/graphql/generated/schema.generated';

export class TaskSetSlotRequest {
  check: boolean;
  goalElementId: string;
  minimumNumberOfTasks: number;
  tasks: TaskIntoSlotInput[];

  constructor(input: Partial<TaskSetSlotInput> & { tasks: TaskIntoSlotInput[]; goalElementId: string }) {
    this.tasks = input.tasks;
    this.goalElementId = input.goalElementId;
    this.check = input.check ?? true;
    this.minimumNumberOfTasks = input.minimumNumberOfTasks ?? 1;
  }
}
