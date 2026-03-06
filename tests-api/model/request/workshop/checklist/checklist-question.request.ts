import { GeneratorHelper } from '../../../../../utils/helpers';
import { SectionQuestion } from '../../../../../utils/graphql/generated/schema.generated';

export class ChecklistQuestionRequest {
  name: string;
  description: string;

  constructor(input: Partial<SectionQuestion> = {}) {
    this.name = input.name ?? GeneratorHelper.productName();
    this.description = input.description ?? GeneratorHelper.paragraph();
  }
}
