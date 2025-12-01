/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { GraphQLClient } from '../graphql-client';
import * as schema from '../../../utils/graphql/generated/schema.generated';

export class SystemAdminGraphqlApi extends GraphQLClient {
  /**
   * Мутация: SaveUser
   * Описание: Создать пользователя
   */
  async saveUser(user: schema.UserInput): Promise<{ id: string; email: string; login: string }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.saveUser({ user });
      return {
        id: response.id!,
        email: response.email!,
        login: response.login!,
      };
    });
  }

  /**
   * Запрос: GetDeadlineListGlobalAdmin
   * Описание: Получить список дедлайнов для администратора продукта
   */
  async getDeadlineListGlobalAdmin(deadlineListGlobalAdminInput: schema.GetDeadlineListGlobalAdminInput): Promise<schema.DeadlineEntitiesV2DTO> {
    return this.query((query) => {
      const response = query.systemAdmin!.getDeadlineListGlobalAdmin({ deadlineListGlobalAdminInput });
      return {
        totalCount: response!.entities.totalCount!,
        items: response!.entities.items.map((item) => ({
          courseName: item.courseName!,
          globalDeadlineId: item.globalDeadlineId!,
          entityId: item.entityId!,
          goalName: item.goalName!,
          completionDays: item.completionDays!,
          shiftDays: item.shiftDays!,
          entityType: item.entityType!,
        })),
      };
    });
  }

  /**
   * Мутация: SaveCourseMeta
   * Описание: Создать глобальный курс
   */
  async saveCourseMeta(courseMeta: schema.CourseMetaInput): Promise<{ courseId: string; name: string }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.saveCourseMeta({ courseMeta });
      return {
        courseId: response.courseId!,
        name: response.name!,
      };
    });
  }

  /**
   * Мутация: SaveGlobalCourse
   * Описание: Добавление проектов на глобальный курс
   */
  async saveGlobalCourse(
    courseId: string,
    deadlineType: schema.DeadlineType,
    courseGoalInputModels: schema.GlobalCourseGoalInput[],
    isAutoWeightsSetting = true,
  ): Promise<{ globalCourseId: string; courseName: string }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.saveGlobalCourse({ courseGoalInputModels, courseId, deadlineType, isAutoWeightsSetting });
      return {
        globalCourseId: response.globalCourseId!,
        courseName: response.courseName!,
      };
    });
  }

  /**
   * Мутация: PublishGlobalCourse
   * Описание: Опубликовать глобальный курс
   */
  async publishGlobalCourse(
    courseId: string,
    courseGoalInputModels: schema.GlobalCourseGoalInput[],
    isAutoWeightsSetting = true,
  ): Promise<{ globalCourseId: string; courseName: string }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.publishGlobalCourse({ courseGoalInputModels, courseId, isAutoWeightsSetting });
      return {
        globalCourseId: response.globalCourseId!,
        courseName: response.courseName!,
      };
    });
  }
}
