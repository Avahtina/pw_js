import { GraphQLClient } from '../graphql-client';

export class Sc21BaTaskCheckGraphqlApi extends GraphQLClient {
  /**
   * Запрос: GetLatestChecklistForTask
   * Описание: Получить информацию о чек-листе в задание
   */
  async getLatestChecklistForTask(
    taskId: string,
  ): Promise<{ sectionList: { name: string; kindQuestionId: string; questionList: { name: string; sectionQuestionId: string }[] }[] }> {
    return this.query((query) => {
      const response = query.sc21BaTaskCheck!.getLatestChecklistForTask({ taskId: taskId })!;

      return {
        sectionList: response.sectionList.map((section) => ({
          name: section.name!,
          kindQuestionId: section.kindQuestionId!,
          questionList: section.questionList!.map((question) => ({
            name: question!.name!,
            sectionQuestionId: question!.sectionQuestionId!,
          })),
        })),
      };
    });
  }
}
