import { GeneratorHelper } from '../../../../utils/helpers';
import { LocalCourseAssignedEntityType, LocalCourseGoalInput, LocalCourseInput } from '../../../../utils/graphql/generated/schema.generated';

export class LocalCourseRequest {
  globalCourseId: string;
  assignedEntityId: string;
  assignedEntityType: LocalCourseAssignedEntityType;
  startDate: string;
  startRegisterDate: string;
  endRegisterDate: string;
  isDeadlineFree: boolean;
  isPublished: boolean;
  localCourseGoals: LocalCourseGoalInput[];

  constructor(input: Partial<LocalCourseInput> & { globalCourseId: string; assignedEntityId: string; localCourseGoals: LocalCourseGoalInput[] }) {
    this.globalCourseId = input.globalCourseId;
    this.assignedEntityId = input.assignedEntityId;
    this.localCourseGoals = input.localCourseGoals;
    this.assignedEntityType = input.assignedEntityType ?? LocalCourseAssignedEntityType.STAGE_SUBJECT_GROUP;
    this.startDate = input.startDate ?? GeneratorHelper.date().toISOString();
    this.startRegisterDate = input.startRegisterDate ?? GeneratorHelper.date({ day: -1 }).toISOString();
    this.endRegisterDate = input.endRegisterDate ?? GeneratorHelper.date({ day: 1 }).toISOString();
    this.isDeadlineFree = input.isDeadlineFree ?? false;
    this.isPublished = input.isPublished ?? false;
  }
}
