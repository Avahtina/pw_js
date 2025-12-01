import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class CourseGoalRequest {
  goalId: string;
  order: number;
  checkFrom: number;
  beginFrom: number;
  signUpFrom: number;
  projectHours: number;
  globalCourseGoalId: string;
  isContentAvailable: boolean;
  periodSettings: schema.PeriodSettings;

  constructor(
    input: Partial<schema.GlobalCourseGoalInput> & {
      goalId: string;
    },
  ) {
    this.goalId = input.goalId;
    this.order = input.checkFrom ?? 0;
    this.checkFrom = input.checkFrom ?? 1;
    this.beginFrom = input.beginFrom ?? 1;
    this.signUpFrom = input.signUpFrom ?? 1;
    this.projectHours = input.beginFrom ?? 24;
    this.globalCourseGoalId = input.globalCourseGoalId ?? '';
    this.isContentAvailable = input.isContentAvailable ?? true;
    this.periodSettings = input.periodSettings ?? schema.PeriodSettings.ON;
  }
}
