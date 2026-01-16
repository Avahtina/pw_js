import { GeneratorHelper } from '../../../../../utils/helpers';
import { ContentTagInput, ContentTagTypeEnum } from '../../../../../utils/graphql/generated/schema.generated';

export class ContentTagRequest {
  tagName: string;
  tagType: ContentTagTypeEnum;

  constructor(input: Partial<ContentTagInput> = {}) {
    this.tagName = input.tagName ?? GeneratorHelper.words(1);
    this.tagType = input.tagType ?? ContentTagTypeEnum.CUSTOM;
  }
}
