import { GraphQLClient } from '../graphql-client';
import * as schema from '../../../utils/graphql/generated/schema.generated';
/**
 * Мутация: SaveCourseEvaluationRulesWithoutPlan
 * Описание: Сохраняет правила оценки для курса без привязки к учебному плану
 */
export class CourseGraphqlApi extends GraphQLClient {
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
}
