import { GraphQLClient } from '../graphql-client';
import * as Schema from '@utils/graphql/generated/schema.generated';

export class BusinessAdminGraphqlApi extends GraphQLClient {
  /**
   * Мутация: SaveModuleAttemptsSettings
   * Описание: Добавить настройки повторного прохождения для проекта
   */
  async saveModuleAttemptsSettings(
    goalId: string,
    moduleAttemptSettings: Schema.ModuleAttemptsSettingsInput,
  ): Promise<{
    maxModuleAttempts: number;
    isUnlimitedAttempts: boolean;
    attemptCountingFormula: Schema.AttemptCountingFormulaEnum;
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
    filterRoles?: Schema.ROLES[];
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
      const response = query.businessAdmin!.getAcademicYears();
      return response.map((year) => ({
        id: year.id!,
        name: year.name!,
      }));
    });
  }

  /**
   * Запрос: GetStageGroups
   * Описание: Получить список параллелей
   */

  async getStageGroups(academicYearId: string): Promise<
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
  async saveTaskAdditionalAttributes(additionalAttributes: Schema.AdditionalAttributesInput): Promise<{ saveTaskAdditionalAttributes: boolean }> {
    return this.mutation((mutation) => {
      const response = mutation.businessAdmin!.saveTaskAdditionalAttributes({ additionalAttributes });
      return { saveTaskAdditionalAttributes: response };
    });
  }

  /**
   * Мутация: SaveGameCoalitionV3
   * Описание: Добавить трайб
   */
  async saveGameCoalitionV3(gameCoalition: Schema.GameCoalitionInputV3): Promise<{ id: string; name: string }> {
    return this.mutation((mutation) => {
      const response = mutation.businessAdmin!.saveGameCoalitionV3({ gameCoalition });
      return { id: response.id!, name: response.name! };
    });
  }

  /**
   * Мутация: SaveGameTournament
   * Описание: Добавить турнир
   */
  async saveGameTournament(gameTournament: Schema.GameTournamentInput): Promise<{ id: string; name: string }> {
    return this.mutation((mutation) => {
      const response = mutation.businessAdmin!.saveGameTournament({ gameTournament });
      return { id: response.id!, name: response.name! };
    });
  }

  /**
   * Мутация: DeleteGameTournament
   * Описание: Удалить турнир
   */
  async deleteGameTournament(gameTournamentId: string): Promise<boolean> {
    return this.mutation((mutation) => mutation.businessAdmin!.deleteGameTournament({ gameTournamentId }));
  }

  /**
   * Мутация: DeleteGameCoalition
   * Описание: Удалить трайб
   */
  async deleteGameCoalition(gameCoalitionId: string): Promise<boolean> {
    return this.mutation((mutation) => mutation.businessAdmin!.deleteGameCoalition({ gameCoalitionId }));
  }

  /**
   * Мутация: CloseTournament
   * Описание: Завершить турнир
   */
  async closeTournament(tournamentId: string): Promise<{ id: string }> {
    return this.mutation((mutation) => {
      const response = mutation.businessAdmin!.closeTournament({ tournamentId });
      return { id: response.id! };
    });
  }

  /**
   * Запрос: GetStagesWithNames
   * Описание: Получить список параллелей
   */
  async getStagesWithNames(academicYearId: string): Promise<{ id: string; name: string }[]> {
    return this.query((query) => {
      const response = query.businessAdmin!.getStagesWithNames({ academicYearId });
      return response.map((item) => ({
        id: item.id!,
        name: item.name!,
      }));
    });
  }

  /**
   * Запрос: GetCoalitionBackgrounds
   * Описание: Получить список обоев для трайба
   */
  async getCoalitionBackgrounds(): Promise<{ id: number; smallImg: string }[]> {
    return this.query((query) => {
      const response = query.businessAdmin!.getCoalitionBackgrounds;
      return response.map((item) => ({
        id: item.coalitionBackgroundId!,
        smallImg: item.smallImg!,
      }));
    });
  }

  /**
   * Запрос: GetCoalitionMasterAvatars
   * Описание: Получить список аватарок для мастера трайба
   */
  async getCoalitionMasterAvatars(): Promise<{ id: number; imgUrl: string }[]> {
    return this.query((query) => {
      const response = query.businessAdmin!.getCoalitionMasterAvatars;
      return response.map((item) => ({
        id: item.coalitionMasterAvatarId!,
        imgUrl: item.imgUrl!,
      }));
    });
  }

  /**
   * Запрос: GetSchoolGameTournamentsV2
   * Описание: Получить список турниров
   */
  async getSchoolGameTournamentsV2(timeStatus: Schema.TimeStatus): Promise<{ id: string }[]> {
    return this.query((query) => {
      const response = query.businessAdmin?.getSchoolGameTournamentsV2({ limit: 9999, offset: 0, timeStatus }) ?? [];
      return response.map((item) => ({
        id: item.id!,
      }));
    });
  }

  /**
   * Запрос: GetSchoolGameCoalitionsV2
   * Описание: Получить список трайбов
   */
  async getSchoolGameCoalitionsV2(schoolId: string, nameSearch?: string): Promise<{ id: string; name: string }[]> {
    return this.query((query) => {
      const response = query.businessAdmin!.getSchoolGameCoalitionsV2({ schoolId, nameSearch });
      return response.map((item) => ({
        id: item.id!,
        name: item.name!,
      }));
    });
  }
}
