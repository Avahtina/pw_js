import { GeneratorHelper } from '../../../../../utils/helpers';
import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class SoftSkillPercentageRequest {
  softSkillTypeId: string;
  percentage: number;

  constructor(input: Partial<schema.SoftSkillPercentageInput> & { softSkillTypeId: string }) {
    this.softSkillTypeId = input.softSkillTypeId;
    this.percentage = input.percentage ?? GeneratorHelper.rangeNumber(1, 100);
  }
}
