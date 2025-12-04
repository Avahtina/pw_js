import { TaskIntoSlotInput } from '../../../../../utils/graphql/generated/schema.generated';

export class TaskIntoSlotRequest {
  mandatory: boolean;
  taskId: string;
  order: string;

  constructor(input: Partial<TaskIntoSlotInput> & { taskId: string }) {
    this.taskId = input.taskId;
    this.mandatory = input.mandatory ?? true;
    this.order = input.order ?? '2000';
  }
}
