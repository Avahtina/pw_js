import { GeneratorHelper } from '../../../../../utils/helpers';
import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class MentorCheckRequest {
  orderNumber: number;
  percentage: number;

  constructor(input: Partial<schema.MentorCheckInput> = {}) {
    this.orderNumber = input.orderNumber ?? 0;
    this.percentage = input.percentage ?? GeneratorHelper.rangeNumber(1, 100);
  }
}
