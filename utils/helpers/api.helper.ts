import { AUTH_DATA } from '../data';
import { APIRequestContext } from '@playwright/test';
import { ContextContainer } from '../context/default.context';
import * as schema from '../../utils/graphql/generated/schema.generated';

import * as Methods from '../../tests-api/api-methods/methods';
import * as Models from '../../tests-api/model/request';

import { OtpHelper } from './otp.helper';
import { DataHelper } from './data.helper';
import { DictionaryHelper } from './dictionary.helper';

export class ApiHelper {
  dictionary: DictionaryHelper;

  user: Methods.UserGraphqlApi;
  keycloak: Methods.KeycloakApi;
  course: Methods.CourseGraphqlApi;
  teacher: Methods.TeacherGraphqlApi;
  workshop: Methods.WorkshopGraphqlApi;
  school21: Methods.School21GraphqlApi;
  systemAdmin: Methods.SystemAdminGraphqlApi;
  businessAdmin: Methods.BusinessAdminGraphqlApi;
  s21StudyProgram: Methods.S21StudyProgramGraphqlApi;
  award: Methods.AwardGraphqlApi;
  gamification: Methods.GamificationGraphqlApi;
  sc21BaTaskCheck: Methods.Sc21BaTaskCheckGraphqlApi;

  constructor(context: ContextContainer, baseUrl: string) {
    this.dictionary = new DictionaryHelper();

    this.course = new Methods.CourseGraphqlApi(context, baseUrl);
    this.user = new Methods.UserGraphqlApi(context, baseUrl);
    this.keycloak = new Methods.KeycloakApi(context, baseUrl);
    this.course = new Methods.CourseGraphqlApi(context, baseUrl);
    this.teacher = new Methods.TeacherGraphqlApi(context, baseUrl);
    this.workshop = new Methods.WorkshopGraphqlApi(context, baseUrl);
    this.school21 = new Methods.School21GraphqlApi(context, baseUrl);
    this.systemAdmin = new Methods.SystemAdminGraphqlApi(context, baseUrl);
    this.businessAdmin = new Methods.BusinessAdminGraphqlApi(context, baseUrl);
    this.s21StudyProgram = new Methods.S21StudyProgramGraphqlApi(context, baseUrl);
    this.award = new Methods.AwardGraphqlApi(context, baseUrl);
    this.gamification = new Methods.GamificationGraphqlApi(context, baseUrl);
    this.sc21BaTaskCheck = new Methods.Sc21BaTaskCheckGraphqlApi(context, baseUrl);
  }

  /**
   * Выполняет полный процесс авторизации пользователя в Keycloak:
   * 1) инициирует OIDC-flow и получает tabId
   * 2) проходит шаг аутентификации по логину и паролю
   * 3) при наличии otpSecret — подтверждает OTP
   * 4) выполняет обязательную проверку EDU-consistency
   * 5) получаем productId и orgUnitId для выставления хедеров «queryFetcher»
   * 6) получает access_token и обновляет контекст
   *
   * @param username - логин пользователя
   * @param password - пароль пользователя
   * @param otpSecret - одноразовый код (необязателен для пользователей без 2FA)
   * @returns обновлённый APIRequestContext с установленными cookies
   */
  async login(username: string, password: string, otpSecret?: string): Promise<APIRequestContext> {
    const authUrl = await this.keycloak.getOpenIdConnectAuth();
    let tabId = authUrl.searchParams.get('tab_id')!;

    const otpActionUrl = await this.keycloak.postLoginActionsAuthenticateLogin(authUrl, username, password);

    if (otpSecret && otpActionUrl) {
      tabId = await this.keycloak.postLoginActionsAuthenticateOtp(otpActionUrl, otpSecret);
    }

    await this.keycloak.getLoginActionsEduConsistencyCheck(tabId);
    await this.keycloak.postOpenIdConnectToken(username, password);

    const userSchoolRolesData = await this.user.getCurrentUserSchoolRoles();
    const schoolId = userSchoolRolesData.find((item) => item.isActive)?.schoolId;

    /**
     * PLATFORM_PRODUCT_ID задается статично (методика аналогична фронтовой)
     * https://gitlab.sdp.21-school.ru/S21_MAIN/s21-application/-/blob/master/src/App/ApolloClient/links/context.ts?ref_type=heads#L12
     */
    process.env.PLATFORM_PRODUCT_ID = '96098f4b-5708-4c42-a62c-6893419169b3';
    process.env.PLATFORM_ORG_UNIT_ID = schoolId ?? process.env.PLATFORM_PRODUCT_ID;

    return this.keycloak.container.context;
  }

  /**
   * Регистрирует нового сотрудника и при необходимости
   * автоматически сбрасывает временный пароль и настраивает OTP.
   *
   * @param model - данные пользователя для создания
   * @param isResetTempPassword - нужно ли сразу обновить временный пароль и настроить OTP
   * @returns логин, итоговый пароль и одноразовый OTP-код (если был настроен)
   */
  async registerEmployee(model: Models.UserModel, isResetTempPassword = true): Promise<{ login: string; password: string; otpCode: string }> {
    const userData = await this.systemAdmin.saveUser(model);
    const tempPasswords = await this.user.setTemporaryPasswordsAndReturnPairs([userData.id]);
    const credentialsWithOTP = { login: tempPasswords[0].login!, password: tempPasswords[0].password!, otpCode: '' };

    if (isResetTempPassword) {
      const baseUrl = await this.keycloak.getOpenIdConnectAuth();
      const tabId = baseUrl.searchParams.get('tab_id')!;

      await this.keycloak.postLoginActionsAuthenticateLogin(baseUrl, credentialsWithOTP.login, credentialsWithOTP.password);

      const updatePasswordUrl = await this.keycloak.getLoginActionsUpdatePassword(tabId);
      const otpData = await this.keycloak.postLoginActionsUpdatePassword(updatePasswordUrl, credentialsWithOTP.login, AUTH_DATA.DEFAULT_PASSWORD);
      credentialsWithOTP.password = AUTH_DATA.DEFAULT_PASSWORD;

      if (otpData) {
        const otpCode = OtpHelper.generateCode(otpData.authCode);
        await this.keycloak.postLoginActionsConfigureTotpEdu(otpData.otpAction, otpCode, otpData.totpSecret);
        credentialsWithOTP.otpCode = otpCode;
      }
    }

    return credentialsWithOTP;
  }

  /**
   * Создает задачу в GitLab с автоматической публикацией контента.
   *
   * @param {TaskMetaRequest} task - Метаданные задачи (по умолчанию: новый экземпляр TaskMetaRequest)
   * @param {TaskContentRequest} content - Контент задачи (по умолчанию: новый экземпляр TaskContentRequest)
   * @returns {Promise<{id: string, title: string}>} Объект с идентификатором и названием задания
   */
  async createGitLabTask(task = new Models.TaskMetaRequest(), content = new Models.TaskContentRequest()): Promise<{ id: string; title: string }> {
    const images = await this.dictionary.getGitlabDockerImagesForAutoQA();
    const image = DataHelper.getRandomElement(images);

    const taskData = await this.workshop.saveTask({ taskMeta: task, content: content, isSchool21: true });
    const refs = await this.systemAdmin.getGitlabRepositoryTags(taskData.id);
    const ref = DataHelper.getRandomElement(refs);

    const languages = await this.systemAdmin.getGitlabLanguagesToPublish(taskData.id, ref.release);
    await this.systemAdmin.publishGitlabContent(taskData.id, image.name, ref.release, languages);

    return taskData;
  }

  /**
   * Создает учебный модуль (проект) и добавляет в него задачи.
   *
   * @param {string[]} taskIds - Массив ID задач для добавления в модуль
   * @param {ModuleMetaRequest} meta - Метаданные модуля (по умолчанию: новый экземпляр ModuleMetaRequest)
   * @returns {Promise<{id: string, title: string}>} Объект с идентификатором и названием проекта
   */
  async createProject(taskIds: string[], meta = new Models.ModuleMetaRequest()): Promise<{ id: string; title: string }> {
    const moduleLevelModel = new Models.ModuleLevelRequest();
    const projectData = await this.teacher.saveModule(meta, [moduleLevelModel]);

    const moduleAttemptModel = new Models.AttemptsSettingsRequest();
    await this.businessAdmin.saveModuleAttemptsSettings(projectData.id, moduleAttemptModel);

    if (taskIds.length !== 0) {
      const taskSet = DataHelper.getRandomElement(projectData.taskSets);
      const slot = DataHelper.getElementByProperty(taskSet.slots, 'isCheck', true);

      const taskInfoModels = taskIds.map((taskId) => new Models.TaskIntoSlotRequest({ taskId }));
      const taskSetSlotModel = new Models.TaskSetSlotRequest({ tasks: taskInfoModels, goalElementId: slot.goalElementId });

      const taskSetSlotsModel = new Models.TaskSetSlotsRequest({ taskSetId: taskSet.taskSetId, slots: [taskSetSlotModel] });
      await this.teacher.changeTaskSetSlots(taskSetSlotsModel);
    }

    return projectData;
  }

  /**
   * Создаёт глобальный курс с привязкой проекта
   * @param input - Параметры создания глобального курса
   * @param input.projectDataIds - Идентификаторы проекта, который будет добавлен в курс
   * @param input.courseType - Тип курса По умолчанию: `INTENSIVE`
   * @param input.deadlineType - Тип дедлайна для курса По умолчанию: `NO_DEADLINE`
   *
   * @returns Объект с данными созданного глобального курса
   * @returns.globalCourseId - Уникальный идентификатор созданного глобального курса
   * @returns.courseName - Название курса
   * @returns.courseGoals - Массив привязанных целей курса
   * @returns.courseGoals[].globalCourseGoalId - Идентификатор внутри глобального курса
   * @returns.courseGoals[].goalId -
   */
  async createGlobalCourse(input: {
    projectDataIds: string[];
    courseType?: schema.CourseType;
    deadlineType?: schema.DeadlineType;
  }): Promise<{ globalCourseId: string; courseName: string; courseGoals: { globalCourseGoalId: string; goalId: string }[] }> {
    const courseGoalModels = input.projectDataIds.map((projectId) => new Models.CourseGoalRequest({ goalId: projectId }));
    const courseModel = new Models.CourseMetaRequest({ courseType: input.courseType ?? schema.CourseType.INTENSIVE });
    const courseData = await this.systemAdmin.saveCourseMeta(courseModel);
    return await this.systemAdmin.saveGlobalCourse(courseData.id, input.deadlineType ?? schema.DeadlineType.NO_DEADLINE, courseGoalModels);
  }
}
