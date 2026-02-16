import { GraphQLClient } from '../graphql-client';
import { ContentInput, ContentTagInput, TaggedEntityTypeEnum, TaskMetaInput } from '../../../utils/graphql/generated/schema.generated';

export class WorkshopGraphqlApi extends GraphQLClient {
  /**
   * Мутация: SaveTask
   * Описание: Добавить задание
   */
  async saveTask(input: {
    taskMeta: TaskMetaInput;
    content: ContentInput;
    taskId?: string;
    isSchool21?: boolean;
  }): Promise<{ id: string; title: string }> {
    input.isSchool21 = input.isSchool21 ?? true;

    return this.mutation((mutation) => {
      const response = mutation.workshop!.saveTask(input);
      return {
        id: response.id!,
        title: response.title!,
      };
    });
  }

  /**
   * Мутация: SetContentTags
   * Описание: Добавить теги для курса/проекта/задания
   */
  async setContentTags(
    entityId: string,
    contentTags: ContentTagInput[],
    taggedEntityType: TaggedEntityTypeEnum,
  ): Promise<{ id: string; name: string }[]> {
    return this.mutation((mutation) => {
      const response = mutation.workshop!.setContentTags({ entityId, contentTags, taggedEntityType });
      return response.map((entity) => ({
        id: entity.tagId!,
        name: entity.tagName!,
      }));
    });
  }
}
