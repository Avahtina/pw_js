import { ChecklistSection } from '../../../../../utils/graphql/generated/schema.generated';
import { GeneratorHelper } from '../../../../../utils/helpers';

export class ChecklistSectionRequest {
  name: string;
  description: string;

  constructor(input: Partial<ChecklistSection> = {}) {
    this.name = input.name ?? GeneratorHelper.productName();
    this.description = input.description ?? GeneratorHelper.paragraph();
  }
}
