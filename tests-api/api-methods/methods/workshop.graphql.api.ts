import { GraphQLClient } from '../graphql-client';
import { ContentInput, ContentTagInput, TaggedEntityTypeEnum, TaskMetaInput } from '../../../utils/graphql/generated/schema.generated';

export class WorkshopGraphqlApi extends GraphQLClient {
  /**
   * Мутация: SaveTask
   * Описание: Добавить задание
   */
  async saveTask(
    taskMeta: TaskMetaInput,
    content: ContentInput,
    isSchool21 = true,
    linkSlot = null,
    taskId = null,
  ): Promise<{
    id: string;
    title: string;
  }> {
    return this.mutation((mutation) => {
      const response = mutation.workshop!.saveTask({ content, isSchool21, linkSlot, taskId, taskMeta });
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
