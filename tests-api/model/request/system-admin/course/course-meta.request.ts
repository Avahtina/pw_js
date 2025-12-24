import { CommonHelper, GeneratorHelper } from '../../../../../utils/helpers';
import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class CourseMetaRequest {
  name: string;
  subjectId: string;
  experience: number;
  attemptsCount: number;
  percentageOfCompletion: number;
  description: string;
  tags: string[];
  contentTags: schema.ContentTagInput[];
  courseType: schema.CourseType;
  attemptCountingFormula: schema.AttemptCountingFormulaEnum;
  isUnlimitedAttempts: boolean;

  constructor(
    input: Partial<schema.CourseMetaInput> & {
      courseType: schema.CourseType;
    },
  ) {
    this.subjectId = input.subjectId ?? '49'; // Используется только предмет «Программирование»
    this.tags = input.tags ?? [];
    this.courseType = input.courseType;
    this.name = input.name ?? CommonHelper.getUnique(GeneratorHelper.productName());
    this.isUnlimitedAttempts = input.isUnlimitedAttempts ?? false;
    this.description = input.description ?? GeneratorHelper.paragraph();
    this.experience = input.experience ?? GeneratorHelper.rangeNumber(1, 100);
    this.attemptsCount = input.attemptsCount ?? GeneratorHelper.rangeNumber(1, 4);
    this.percentageOfCompletion = input.experience ?? GeneratorHelper.rangeNumber(1, 100);
    this.attemptCountingFormula = input.attemptCountingFormula ?? schema.AttemptCountingFormulaEnum.LAST;
    this.contentTags = input.contentTags ?? [{ tagName: GeneratorHelper.words(1), tagType: schema.ContentTagTypeEnum.CUSTOM }];
  }
}
