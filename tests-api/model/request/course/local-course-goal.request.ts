import { GeneratorHelper } from '../../../../utils/helpers';
import { LocalCourseGoalInput, PeriodSettings } from '../../../../utils/graphql/generated/schema.generated';

export class LocalCourseGoalRequest {
  goalId: string;
  beginDate: string;
  checkDate: string;
  deadlineDate: string;
  order: string;
  periodSettings: PeriodSettings;

  constructor(input: Partial<LocalCourseGoalInput> & { goalId: string }) {
    this.goalId = input.goalId;
    this.periodSettings = input.periodSettings ?? PeriodSettings.ON;
    this.checkDate = input.checkDate ?? GeneratorHelper.date({ day: 1 }).toISOString();
    this.beginDate = input.beginDate ?? GeneratorHelper.date({ day: -1 }).toISOString();
    this.order = input.order ?? GeneratorHelper.rangeNumber(0, 10).toString();
    this.deadlineDate = input.deadlineDate ?? GeneratorHelper.date({ day: 4 }).toISOString();
  }
}
