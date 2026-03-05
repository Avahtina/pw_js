import { GraphQLClient } from '../graphql-client';
import { AdditionalAttributesInput, AttemptCountingFormulaEnum, ModuleAttemptsSettingsInput, ROLES } from '@utils/graphql/generated/schema.generated';

export class BusinessAdminGraphqlApi extends GraphQLClient {
  /**
   * Мутация: SaveModuleAttemptsSettings
   * Описание: Добавить настройки повторного прохождения для проекта
   */
  async saveModuleAttemptsSettings(
    goalId: string,
    moduleAttemptSettings: ModuleAttemptsSettingsInput,
  ): Promise<{
    maxModuleAttempts: number;
    isUnlimitedAttempts: boolean;
    attemptCountingFormula: AttemptCountingFormulaEnum;
  }> {
    return this.mutation((mutation) => {
      const response = mutation.businessAdmin!.saveModuleAttemptsSettings({ goalId, moduleAttemptSettings });
      return {
        maxModuleAttempts: response.maxModuleAttempts!,
        isUnlimitedAttempts: response.isUnlimitedAttempts!,
        attemptCountingFormula: response.attemptCountingFormula!,
      };
    });
  }

  /**
   * Запрос: GetUsers
   * Описание: Получить список пользователей
   */
  async getUsers(input: {
    filterRoles?: ROLES[];
    filterStageGroups?: string[];
    filterSchools?: string[];
  }): Promise<{ userId: string; login: string; studentRoles: { id: string }[] }[]> {
    return this.query((query) => {
      const response = query.businessAdmin!.getUsers(input);
      return response.map((user) => ({
        userId: user!.id!,
        login: user!.login!,
        studentRoles: user!.studentRoles!.map((studentRole) => ({
          id: studentRole.id!,
        })),
      }));
    });
  }

  /**
   * Запрос: GetStageById
   * Описание: Получить параллель по ID
   */
  async getStageById(stageId: string): Promise<{ id: string; name: string }> {
    return this.query((query) => {
      const response = query.businessAdmin!.getStageById({ stageId });

      return {
        id: response.id!,
        name: response.name!,
      };
    });
  }

  /**
   * Запрос: GetStudentsByStageSubjectGroup
   * Описание: Получить список пользователей в заданном классе
   */
  async getStudentsByStageSubjectGroup(stageSubjectGroupId: string): Promise<{ userId: string; studentId: string }[]> {
    return this.query((query) => {
      const response = query.businessAdmin!.getStudentsByStageSubjectGroup({ stageSubjectGroupId, pagingInput: { limit: 100, offset: 1 } });
      return response.map((student) => ({
        userId: student.studentUserId!,
        studentId: student.studentId!,
      }));
    });
  }

  /**
   * Запрос: GetAcademicYears
   * Описание: Получить список академических лет
   */
  async getAcademicYears(): Promise<{ id: string; name: string }[]> {
    return this.query((query) => {
      const response = query.businessAdmin!.getAcademicYears({ schoolId: '312' });
      return response.map((year) => ({
        id: year.id!,
        name: year.name!,
      }));
    });
  }

  /**
   * Запрос: GetStageGroups
   * Описание: Получить список параллелей
   * TODO В следствие починки «getAcademicYears» необходимо убрать статичный идентификатор
   */

  async getStageGroups(academicYearId = '75304'): Promise<
    {
      id: string;
      name: string;
      stage: number;
      studentNumber: number;
      classSubjects: {
        id: string;
      }[];
    }[]
  > {
    return this.query((query) => {
      const response = query.businessAdmin!.getStageGroups({ academicYearId });
      return response.map((stageGroup) => ({
        id: stageGroup.id!,
        name: stageGroup.name!,
        stage: stageGroup.stage!,
        studentNumber: stageGroup.studentNumber!,
        classSubjects: stageGroup.classSubjects!.map((classSubject) => ({
          id: classSubject.id!,
        })),
      }));
    });
  }

  /**
   * Мутация: s21MassAddAwardToUsers
   * Описание: Массовое добавление награды для списка пользователей
   */
  async s21MassAddAwardToUsers(
    awardId: string,
    logins: string[],
    comment?: string,
  ): Promise<{
    message: string;
    createFile: boolean;
  }> {
    return this.mutation((mutation) => {
      const response = mutation.businessAdmin!.S21MassAddAwardToUsers({ awardId, comment, logins });
      return {
        message: response.message!,
        createFile: response.createFile!,
      };
    });
  }

  /**
   * Запрос: GetSoftSkillTypes
   * Описание: Получить развиваемые навыки
   */
  async getSoftSkillTypes(): Promise<{ id: string; name: string; tenantShortName: string }[]> {
    return this.query((query) => {
      const response = query.businessAdmin!.getSoftSkillTypes();
      return response.map((skill) => ({ id: skill.id!, name: skill.name!, tenantShortName: skill.tenantShortName! }));
    });
  }

  /**
   * Мутация: saveTaskAdditionalAttributes
   * Описание: Добавить дополнительные настройки для занятия
   */
  async saveTaskAdditionalAttributes(additionalAttributes: AdditionalAttributesInput): Promise<{ saveTaskAdditionalAttributes: boolean }> {
    return this.mutation((mutation) => {
      const response = mutation.businessAdmin!.saveTaskAdditionalAttributes({ additionalAttributes });
      return { saveTaskAdditionalAttributes: response };
    });
  }
}
