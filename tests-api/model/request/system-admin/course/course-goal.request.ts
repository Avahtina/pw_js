import * as schema from '../../../../../utils/graphql/generated/schema.generated';
import { GeneratorHelper } from '../../../../../utils/helpers';

export class CourseGoalRequest {
  goalId: string;
  order: number;
  checkFrom: number | null;
  beginFrom: number | null;
  signUpFrom: number | null;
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
    this.order = input.order ?? 0;
    this.checkFrom = input.checkFrom ?? GeneratorHelper.rangeNumber(1, 10);
    this.beginFrom = input.beginFrom ?? GeneratorHelper.rangeNumber(1, 10);
    this.signUpFrom = input.signUpFrom ?? GeneratorHelper.rangeNumber(1, 10);
    this.projectHours = input.projectHours ?? GeneratorHelper.rangeNumber(10, 24);
    this.globalCourseGoalId = input.globalCourseGoalId ?? '';
    this.isContentAvailable = input.isContentAvailable ?? true;
    this.periodSettings = input.periodSettings ?? schema.PeriodSettings.ON;
  }
}
