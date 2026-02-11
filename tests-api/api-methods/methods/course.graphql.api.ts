import { GraphQLClient } from '../graphql-client';
import * as schema from '../../../utils/graphql/generated/schema.generated';
/**
 * Мутация: SaveCourseEvaluationRulesWithoutPlan
 * Описание: Сохраняет правила оценки для курса без привязки к учебному плану
 */
export class CourseGraphqlApi extends GraphQLClient {
  /**
   * Запрос: SaveCourseEvaluationRulesWithoutPlan
   * Описание: Сохранить настройки правил для курса
   */
  async saveCourseEvaluationRulesWithoutPlan(
    globalCourseId: string,
    conditionType: schema.ConditionType,
    evaluationRules: schema.EvaluationRuleGroupInput[],
  ): Promise<schema.EvaluationRuleValue[]> {
    return this.mutation((mutation) => {
      const response = mutation.course!.saveCourseEvaluationRulesWithoutPlan({
        globalCourseId,
        conditionType,
        evaluationRules,
      });
      return response.flatMap((group) => group.rulesInGroup.map((rule) => rule.value));
    });
  }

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
  async saveLocalCourse(localCourse: schema.LocalCourseInput): Promise<{ localCourseId: string }> {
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
