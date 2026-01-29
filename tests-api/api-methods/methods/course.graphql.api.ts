import { GraphQLClient } from '../graphql-client';
import { LocalCourseInput } from '../../../utils/graphql/generated/schema.generated';

export class CourseGraphqlApi extends GraphQLClient {
  /**
   * Запрос: GetAvailableClassesForAssignmentToTheCourse
   * Описание: Получить данные по текущему пользователю
   */
  async getAvailableClassesForAssignmentToTheCourse(
    courseId?: string,
    className?: string,
    stageId?: string,
  ): Promise<{ className: string; stageName: string; stageId: string; stageSubjectGroupId: string }[]> {
    return this.query((query) => {
      const response = query.course!.getAvailableClassesForAssignmentToTheCourse({ courseId, className, stageId });

      return response.map((course) => ({
        stageId: course.stageId!,
        stageName: course.stageName!,
        className: course.className!,
        stageSubjectGroupId: course.stageSubjectGroupId!,
      }));
    });
  }

  /**
   * Мутация: SaveLocalCourse
   * Описание: Назначить класс на локальный курс
   */
  async saveLocalCourse(localCourse: LocalCourseInput): Promise<{ localCourseId: string }> {
    return this.mutation((mutation) => {
      const response = mutation.course!.saveLocalCourse({ localCourse });

      return {
        localCourseId: response.localCourseId!,
      };
    });
  }

  /**
   * Мутация: PublishLocalCourseById
   * Описание: Опубликовать локальный курс
   */
  async publishLocalCourseById(localCourseId: string): Promise<boolean> {
    return this.mutation((mutation) => mutation.course!.publishLocalCourseById({ localCourseId }));
  }
}
