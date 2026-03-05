import { DataHelper, GeneratorHelper } from '../../../../../utils/helpers';
import { ChecklistInput, QuickAction } from '../../../../../utils/graphql/generated/schema.generated';

export class ChecklistMainRequest {
  name: string;
  comment: string;
  introduction: string;
  guidelines: string;
  quickActions: QuickAction[];

  constructor(input: Partial<ChecklistInput> = {}) {
    this.name = input.name ?? GeneratorHelper.productName();
    this.comment = input.comment ?? GeneratorHelper.paragraph();
    this.introduction = input.introduction ?? GeneratorHelper.paragraph();
    this.guidelines = input.guidelines ?? GeneratorHelper.paragraph();
    this.quickActions = input.quickActions ?? [DataHelper.getRandomEnumValue(QuickAction)];
  }
}
