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
   * Мутация: UpdateStudentDeadlineAvailableDays
   * Описание: Обновить количество дней продления дедлайна у студентов
   */
  async updateStudentDeadlineAvailableDays(studentsDaysShift: schema.StudentsDaysShift[]): Promise<{ success: boolean; message: string }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.updateStudentDeadlineAvailableDays({ studentDeadlineDaysUpdateInput: { students: studentsDaysShift } });
      return {
        success: response.success!,
        message: response.message!,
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
  async saveCourseMeta(
    courseMeta: schema.CourseMetaInput,
  ): Promise<{ id: string; title: string; experience: number; subjectId: string; courseType: schema.CourseType }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.saveCourseMeta({ courseMeta });
      return {
        id: response.courseId!,
        title: response.name!,
        subjectId: response.subject.id!,
        courseType: response.courseType!,
        experience: response.experience!,
      };
    });
  }

  /**
   * Мутация: SaveGlobalCourse
   * Описание: Добавить проекты на глобальный курс
   */
  async saveGlobalCourse(
    courseId: string,
    deadlineType: schema.DeadlineType,
    courseGoalInputModels: schema.GlobalCourseGoalInput[],
    isAutoWeightsSetting = true,
  ): Promise<{ globalCourseId: string; courseName: string; courseGoals: { globalCourseGoalId: string; goalId: string }[] }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.saveGlobalCourse({ courseGoalInputModels, courseId, isAutoWeightsSetting, deadlineType });
      return {
        globalCourseId: response.globalCourseId!,
        courseName: response.courseName!,
        courseGoals:
          response.courseGoals?.map((goal) => ({
            globalCourseGoalId: goal.globalCourseGoalId!,
            goalId: goal.goalId!,
          })) ?? [],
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

  /**
   * Мутация: PublishGitlabContent
   * Описание: Опубликовать задание с контентом вида «GitLab»
   */
  async publishGitlabContent(
    taskId: string,
    dockerImageName: string,
    ref: string,
    languages: string[],
  ): Promise<{ result: string; report: string[] }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.publishGitlabContent({ taskId, ref, languages, dockerImageName });
      return {
        result: response.result!,
        report: response.report!,
      };
    });
  }

  /**
   * Запрос: GetGitlabRepositoryTags
   * Описание: Получить теги для контента вида «GitLab»
   */
  async getGitlabRepositoryTags(taskId: string): Promise<{ release: string; name: string }[]> {
    return this.query((query) => {
      const response = query.systemAdmin!.getGitlabRepositoryTags({ taskId });
      return response.map((tag) => ({ release: tag.release!, name: tag.name! }));
    });
  }

  /**
   * Запрос: GetAutotestWeights
   * Описание: Получить величину авто тестов
   */
  async getAutotestWeights(taskId: string): Promise<{ autotests: { id: string; name: string }[] }[]> {
    return this.query((query) => {
      const response = query.systemAdmin!.getAutotestWeights({ taskId });
      return response.map((item) => ({ autotests: item.autotests.map((autotest) => ({ id: autotest.id!, name: autotest.name! })) }));
    });
  }

  /**
   * Запрос: GetGitlabMasterProjectLink
   * Описание: Получить информацию о GitLab проекта
   */
  async getGitlabMasterProjectLink(taskId: string): Promise<{ id: number; sshLink: string; httpsLink: string }> {
    return this.query((query) => {
      const response = query.systemAdmin!.getGitlabMasterProjectLink({ taskId });
      return {
        id: response.id!,
        sshLink: response.sshLink!,
        httpsLink: response.httpsLink!,
      };
    });
  }

  /**
   * Запрос: LoadDictsForChecklist
   * Описание: Получить значения справочника для заполнения чек-листа
   */
  async loadDictsForChecklist(): Promise<{
    language: { value: string; key: string }[];
    criterionScale: { description: string; id: string }[];
    kindQuestions: { kindQuestionId: string; description: string; isPrimary: boolean }[];
  }> {
    return this.query((query) => {
      const response = query.systemAdmin!.loadDictsForChecklist;
      return {
        language: response.language!.map((val) => ({
          key: val.key!,
          value: val.value!,
        })),
        criterionScale: response.criterionScale!.map((val) => ({
          description: val.description!,
          id: val.criterionScaleId!,
        })),
        kindQuestions: response.kindQuestions!.map((kind) => ({
          kindQuestionId: kind.kindQuestionId!,
          description: kind.description!,
          isPrimary: kind.isPrimary!,
        })),
      };
    });
  }

  /**
   * Запрос: GetGitlabDockerImagesForAutoQA
   * Описание: Получить образы для контента вида «GitLab»
   */
  async getGitlabDockerImagesForAutoQA(): Promise<{ id: string; name: string }[]> {
    return this.query((query) => {
      const response = query.systemAdmin!.getGitlabDockerImagesForAutoQA;
      return response.map((image) => ({ id: image.id!, name: image.name! }));
    });
  }

  /**
   * Запрос: GetGitlabLanguagesToPublish
   * Описание: Получить языки для контента вида «GitLab»
   */
  async getGitlabLanguagesToPublish(taskId: string, ref: string): Promise<string[]> {
    return this.query((query) => query.systemAdmin!.getGitlabLanguagesToPublish({ taskId, ref }));
  }

  /**
   * Запрос: GetSubjects
   * Описание: Получить предметы для создания курса
   */
  async getSubjects(types: schema.OrganizationHierarchyType[]): Promise<{ id: string; name: string }[]> {
    return this.query((query) => {
      const response = query.systemAdmin!.getSubjects({ organizationHierarchyTypes: types })!;
      return response.map((subject) => ({ id: subject.id!, name: subject.name! }));
    });
  }

  /**
   * Запрос: GetStages
   * Описание: Получить список параллелей
   */
  async getStages(isSchool21 = true): Promise<{ id: string; name: string }[]> {
    return this.query((query) => {
      const response = query.systemAdmin!.getStages({ isSchool21 });
      return response.map((image) => ({ id: image.id!, name: image.name! }));
    });
  }

  /**
   * Запрос: GetSoftSkillTypes
   * Описание: Получить развиваемые навыки
   */
  async getSoftSkillTypes(isArchive = false): Promise<{ id: string; name: string }[]> {
    return this.query((query) => {
      const response = query.systemAdmin!.getSoftSkillTypes({ isArchive });
      return response.map((skill) => ({ id: skill.id!, name: skill.name! }));
    });
  }

  /**
   * Запрос: loadEvaluationRuleFieldOptions
   * Описание: Получить настройки для конструктора проектов
   */
  async loadEvaluationRuleFieldOptions(params: {
    conditionType: schema.ConditionType;
    planTypeForCondition?: schema.PlanTypeForCondition;
    planGoalId?: string;
    courseGoalId?: string;
  }): Promise<
    {
      id: string;
      name: string;
      valueType: schema.ClauseValueTypeEnum;
      values: schema.KeyValue[] | null;
      subFields: schema.KeyValue[] | null;
      operators: string[];
    }[]
  > {
    return this.query((query) => {
      const response = query.systemAdmin!.loadEvaluationRuleFieldOptions(params);
      return response.map((rule) => ({
        id: rule.id!,
        name: rule.name!,
        valueType: rule.valueType!,
        values:
          rule.values?.map((v) => ({
            key: v.key,
            value: v.value,
          })) ?? null,
        subFields:
          rule.subFields?.map((v) => ({
            key: v.key,
            value: v.value,
          })) ?? null,
        operators: rule.operators!,
      }));
    });
  }

  /**
   * Запрос: loadEvaluationCourseRuleFieldOptions
   * Описание: Получить настройки для конструктора курса
   */
  async loadEvaluationCourseRuleFieldOptions(
    planGoalId: string,
    planTypeForCondition: schema.PlanTypeForCondition,
  ): Promise<
    {
      id: string;
      name: string;
      valueType: schema.ClauseValueTypeEnum;
      values: schema.KeyValue[] | null;
      subFields: schema.KeyValue[] | null;
      operators: string[];
    }[]
  > {
    return this.query((query) => {
      const response = query.systemAdmin!.loadEvaluationCourseRuleFieldOptions({
        planGoalId,
        planTypeForCondition,
      });
      return response.map((rule) => ({
        id: rule.id!,
        name: rule.name!,
        valueType: rule.valueType!,
        values:
          rule.values?.map((v) => ({
            key: v.key,
            value: v.value,
          })) ?? null,
        subFields:
          rule.subFields?.map((v) => ({
            key: v.key,
            value: v.value,
          })) ?? null,
        operators: rule.operators!,
      }));
    });
  }

  /**
   * Мутация: saveEvaluationRulesForGlobalCourseGoal
   * Описание: сохраняет настройки выполнения для проекта
   */
  async saveEvaluationRulesForGlobalCourseGoal(
    globalCourseGoalId: string,
    conditionType: schema.ConditionType,
    evaluationRules: schema.EvaluationRuleGroupInput[],
  ): Promise<schema.EvaluationRuleValue[]> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.saveEvaluationRulesForGlobalCourseGoal({
        conditionType,
        evaluationRules,
        globalCourseGoalId,
      });
      return response.flatMap((group) => group.rulesInGroup.map((rule) => rule.value));
    });
  }

  /**
   * Мутация: updateAutotestWeights
   * Описание: настраивает веса для автопроверку
   */
  async updateAutotestWeights(
    autotests: schema.AutotestWithWeightInput[],
    taskId: string,
  ): Promise<{ autotests: { id: string; name: string }[]; kindQuestion: { kindQuestionId: string; description: string; isPrimary: boolean } }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.updateAutotestWeights({ autotests, taskId });
      const results = response.map((item) => ({
        autotests: item.autotests.map((test) => ({
          id: test.id!,
          name: test.name!,
        })),
        kindQuestion: {
          kindQuestionId: item.kindQuestion.kindQuestionId!,
          description: item.kindQuestion.description!,
          isPrimary: item.kindQuestion.isPrimary!,
        },
      }));
      return results[0];
    });
  }
}
