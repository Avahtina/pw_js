import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class TaskContentRequest {
  contentType: schema.ContentTypeEnum;
  pages: schema.ContentBodyPageInput[];
  taskContent: string;

  constructor(input: Partial<schema.ContentInput> = {}) {
    this.contentType = input.contentType ?? schema.ContentTypeEnum.MARKDOWN;
    this.taskContent = input.taskContent ?? '';
    this.pages = input.pages ?? [];
  }
}
