import { expect, test } from '../../../fixtures/employee.fixtures';
import * as Models from '../../../../../tests-api/model/request';
import { ModuleMetaRequest } from '../../../../../tests-api/model/request';
import { AUTH_DATA } from '../../../../../utils/data';
import * as schema from '../../../../../utils/graphql/generated/schema.generated';
import { ModuleExecutionType, TaskAssignmentEnum, TeamCreateOptionEnum } from '../../../../../utils/graphql/generated/schema.generated';
import { DataHelper, GeneratorHelper } from '../../../../../utils/helpers';

let courseData: { id: string; title: string };
let rulesInfo: {
  id: string;
  name: string;
  valueType: schema.ClauseValueTypeEnum;
  values?: schema.KeyValue[] | null;
  subFields?: schema.KeyValue[] | null;
  operators?: string[];
}[];
let projectData: { id: string; title: string };
let taskData: { id: string; title: string };
let goalCourse: { globalCourseId: string; courseName: string; courseGoals: { globalCourseGoalId: string; goalId: string }[] };

const toastMessage = { successMessage: 'Правила конструктора сохранены', copyBlockMessage: 'Условия скопированы в буфер обмена' };

test.describe('Администратор продукта → Образовательные программы → Курсы -> Конструктор правил проекта', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
    const courseModel = new Models.CourseMetaRequest({ courseType: schema.CourseType.INTENSIVE });
    courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);
  });

  test('#ID-44699 Переход на страницу управления конструктов проекта', async ({ coursesCardPage, projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);
    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await coursesCardPage.projectItemConstructorsIconButton(projectData.title).click();

    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectCoursesConfiguratorPage.tabRulesButton('performing').getLocator).toHaveText('Кто будет выполнять');
    await expect(projectCoursesConfiguratorPage.tabRulesButton('checked').getLocator).toHaveText('Кто будет проверять');
  });

  test('#ID-88024 Кто будет выполнять. Добавление условия', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject(
      [taskData.id],
      new ModuleMetaRequest({ executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, ModuleExecutionType.EXAM]) }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.PERFORMING,
    });
    const dataRule = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: null,
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(
      goalCourse.courseGoals[0].globalCourseGoalId,
      schema.ConditionType.PERFORMING,
      [group],
    );
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 0).click();

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption('Level');
    await projectCoursesConfiguratorPage
      .selectOperatorSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await projectCoursesConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-88026 Кто будет выполнять. Отменить', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject(
      [taskData.id],
      new ModuleMetaRequest({ executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, ModuleExecutionType.EXAM]) }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.PERFORMING,
    });
    const dataRule = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: null,
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(
      goalCourse.courseGoals[0].globalCourseGoalId,
      schema.ConditionType.PERFORMING,
      [group],
    );
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.addRuleSectionButton.click();

    await projectCoursesConfiguratorPage.mainFieldValueSelect(1, 0).chooseOption(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').name);
    await projectCoursesConfiguratorPage
      .selectOperatorSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await projectCoursesConfiguratorPage
      .ruleValueDropdownSingleSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectCoursesConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.undoRuleBlockButton.click();

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeDisabled();
    await expect(projectCoursesConfiguratorPage.undoRuleBlockButton.getLocator).toHaveCount(0);
    await expect(projectCoursesConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(0);
  });

  test('#ID-88031 Кто будет выполнять. Сохранить новое правило', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject(
      [taskData.id],
      new ModuleMetaRequest({ executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, ModuleExecutionType.EXAM]) }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.PERFORMING,
    });

    const dataLevelRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const dataSkillRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Skill');
    const dataDaysCourseRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Days on the course');
    const dataProjectStatusRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Projects in status');
    const dataXpRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'XP');
    const dataProjectClusterRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Project Cluster in status');

    await projectCoursesConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.addRuleSectionButton.click();

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption(dataLevelRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.operators!));
    await projectCoursesConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.values!).value!);

    await projectCoursesConfiguratorPage.addRuleButton(0, 0).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption(dataSkillRule.name);
    await projectCoursesConfiguratorPage.subFieldValueSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.subFields!).value!);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.operators!));
    await expect(projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 1).getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 1).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 1).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 1).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 2).chooseOption(dataDaysCourseRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 2).chooseOption(DataHelper.getRandomElement(dataDaysCourseRule.operators!));
    await expect(projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 2).getLocator).toBeEditable();
    await projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 2).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 2).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 2).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 3).chooseOption(dataProjectStatusRule.name);
    await projectCoursesConfiguratorPage.subFieldValueSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.subFields!).value!);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.operators!));
    await projectCoursesConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 3)
      .chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.values!).value!);

    await projectCoursesConfiguratorPage.addRuleButton(0, 3).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 3).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 4).chooseOption(dataXpRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 4).chooseOption(DataHelper.getRandomElement(dataXpRule.operators!));
    await expect(projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 4).getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 4).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 4).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 4).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 5).chooseOption(dataProjectClusterRule.name);
    await projectCoursesConfiguratorPage
      .subFieldValueSelect(0, 5)
      .chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.subFields!).value!);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 5).chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.operators!));
    await projectCoursesConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 5)
      .chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.values!).value!);

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-88034 Кто будет выполнять. Копировать и вставить блок', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject(
      [taskData.id],
      new ModuleMetaRequest({ executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, ModuleExecutionType.EXAM]) }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.PERFORMING,
    });
    const dataRule1 = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const dataRule2 = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule1),
          logicalOperatorId: null,
        },
        {
          value: new Models.EvaluationRuleValueRequest(dataRule2),
          logicalOperatorId: DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum),
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(
      goalCourse.courseGoals[0].globalCourseGoalId,
      schema.ConditionType.PERFORMING,
      [group],
    );
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.copyRuleBlockButton(0).getLocator).toBeVisible();
    await projectCoursesConfiguratorPage.copyRuleBlockButton(0).click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.copyBlockMessage);
    expect(await projectCoursesConfiguratorPage.getClipboardText()).not.toBeUndefined();

    await projectCoursesConfiguratorPage.pasteRulesButton.click();
    await expect(projectCoursesConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(1);

    await projectCoursesConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));
    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
  });

  test('#ID-88032 Кто будет выполнять. Удаление условия', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject(
      [taskData.id],
      new ModuleMetaRequest({ executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, ModuleExecutionType.EXAM]) }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.PERFORMING,
    });
    const dataRule1 = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const dataRule2 = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule1),
          logicalOperatorId: null,
        },
        {
          value: new Models.EvaluationRuleValueRequest(dataRule2),
          logicalOperatorId: DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum),
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(
      goalCourse.courseGoals[0].globalCourseGoalId,
      schema.ConditionType.PERFORMING,
      [group],
    );
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectCoursesConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();
    await expect(projectCoursesConfiguratorPage.ruleElement(0, 1).getLocator).toBeVisible();
    await projectCoursesConfiguratorPage.deleteRuleButton(0, 1).click();

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(projectCoursesConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(0);
    await expect(projectCoursesConfiguratorPage.selectOperatorSelect(0, 1).getLocator).toHaveCount(0);
  });

  test('#ID-88035 Кто будет выполнять. Изменение условия', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject(
      [taskData.id],
      new ModuleMetaRequest({ executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, ModuleExecutionType.EXAM]) }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.PERFORMING,
    });
    const dataRule1 = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const dataRule2 = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule1),
          logicalOperatorId: null,
        },
        {
          value: new Models.EvaluationRuleValueRequest(dataRule2),
          logicalOperatorId: DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum),
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(
      goalCourse.courseGoals[0].globalCourseGoalId,
      schema.ConditionType.PERFORMING,
      [group],
    );
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectCoursesConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption('Level');
    expect(await projectCoursesConfiguratorPage.selectOperatorSelect(0, 0).getText()).toBe(' ');
    expect(await projectCoursesConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).getText()).toBe('');

    await projectCoursesConfiguratorPage
      .selectOperatorSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await projectCoursesConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(projectCoursesConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(1);
  });

  test('#ID-118349 Кто будет проверять. Добавление условия', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.CHECKED,
    });
    const dataRule = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: null,
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(goalCourse.courseGoals[0].globalCourseGoalId, schema.ConditionType.CHECKED, [
      group,
    ]);
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 0).click();

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption('Level');
    await projectCoursesConfiguratorPage
      .selectOperatorSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await projectCoursesConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-118419 Кто будет проверять. Отменить', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.CHECKED,
    });
    const dataRule = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: null,
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(goalCourse.courseGoals[0].globalCourseGoalId, schema.ConditionType.CHECKED, [
      group,
    ]);
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.addRuleSectionButton.click();

    await projectCoursesConfiguratorPage.mainFieldValueSelect(1, 0).chooseOption(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').name);
    await projectCoursesConfiguratorPage
      .selectOperatorSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await projectCoursesConfiguratorPage
      .ruleValueDropdownSingleSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectCoursesConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.undoRuleBlockButton.click();

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeDisabled();
    await expect(projectCoursesConfiguratorPage.undoRuleBlockButton.getLocator).toHaveCount(0);
    await expect(projectCoursesConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(0);
  });

  test('#ID-118351 Кто будет проверять. Сохранить новое правило', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.CHECKED,
    });
    const dataLevelRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const dataSkillRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Skill');
    const dataDaysCourseRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Days on the course');
    const dataProjectStatusRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Projects in status');
    const dataXpRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'XP');
    const dataProjectClusterRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Project Cluster in status');
    const dataAllowReerRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Allow to evaluate the same project of the same peer');
    const dataDaysSinceEvulationRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Days past since the last evaluation');
    const dataNumbersCheckRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Number of individual checks required');

    await projectCoursesConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.addRuleSectionButton.click();

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption(dataLevelRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.operators!));
    await projectCoursesConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.values!).value!);

    await projectCoursesConfiguratorPage.addRuleButton(0, 0).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption(dataSkillRule.name);
    await projectCoursesConfiguratorPage.subFieldValueSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.subFields!).value!);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.operators!));
    await expect(projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 1).getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 1).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 1).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 1).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 2).chooseOption(dataDaysCourseRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 2).chooseOption(DataHelper.getRandomElement(dataDaysCourseRule.operators!));
    await expect(projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 2).getLocator).toBeEditable();
    await projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 2).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 2).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 2).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 3).chooseOption(dataProjectStatusRule.name);
    await projectCoursesConfiguratorPage.subFieldValueSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.subFields!).value!);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.operators!));
    await projectCoursesConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 3)
      .chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.values!).value!);

    await projectCoursesConfiguratorPage.addRuleButton(0, 3).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 3).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 4).chooseOption(dataXpRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 4).chooseOption(DataHelper.getRandomElement(dataXpRule.operators!));
    await expect(projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 4).getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 4).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 4).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 4).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 5).chooseOption(dataProjectClusterRule.name);
    await projectCoursesConfiguratorPage
      .subFieldValueSelect(0, 5)
      .chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.subFields!).value!);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 5).chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.operators!));
    await projectCoursesConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 5)
      .chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.values!).value!);

    await projectCoursesConfiguratorPage.addRuleButton(0, 5).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 5).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 6).chooseOption(dataAllowReerRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 6).chooseOption(DataHelper.getRandomElement(dataAllowReerRule.operators!));
    await projectCoursesConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 6)
      .findAndChooseOption(DataHelper.getRandomElement(dataAllowReerRule.values!).value!);

    await projectCoursesConfiguratorPage.addRuleButton(0, 6).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 6).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 7).chooseOption(dataDaysSinceEvulationRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 7).chooseOption(DataHelper.getRandomElement(dataDaysSinceEvulationRule.operators!));
    await expect(projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 7).getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 7).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCoursesConfiguratorPage.addRuleButton(0, 7).click();
    await projectCoursesConfiguratorPage.logicalOperatorInGroupSelect(0, 7).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 8).chooseOption(dataNumbersCheckRule.name);
    await projectCoursesConfiguratorPage.selectOperatorSelect(0, 8).chooseOption(DataHelper.getRandomElement(dataNumbersCheckRule.operators!));
    await expect(projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 8).getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.ruleValueTextFieldInput(0, 8).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-118420 Кто будет проверять. Копировать и вставить блок', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.CHECKED,
    });
    const dataRule1 = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const dataRule2 = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule1),
          logicalOperatorId: null,
        },
        {
          value: new Models.EvaluationRuleValueRequest(dataRule2),
          logicalOperatorId: DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum),
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(goalCourse.courseGoals[0].globalCourseGoalId, schema.ConditionType.CHECKED, [
      group,
    ]);
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.copyRuleBlockButton(0).getLocator).toBeVisible();
    await projectCoursesConfiguratorPage.copyRuleBlockButton(0).click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.copyBlockMessage);
    expect(await projectCoursesConfiguratorPage.getClipboardText()).not.toBeUndefined();

    await projectCoursesConfiguratorPage.pasteRulesButton.click();
    await expect(projectCoursesConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(1);

    await projectCoursesConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));
    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
  });

  test('#ID-118357 Кто будет проверять. Удаление условия', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.CHECKED,
    });
    const dataRule1 = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const dataRule2 = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule1),
          logicalOperatorId: null,
        },
        {
          value: new Models.EvaluationRuleValueRequest(dataRule2),
          logicalOperatorId: DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum),
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(goalCourse.courseGoals[0].globalCourseGoalId, schema.ConditionType.CHECKED, [
      group,
    ]);
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectCoursesConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();
    await expect(projectCoursesConfiguratorPage.ruleElement(0, 1).getLocator).toBeVisible();
    await projectCoursesConfiguratorPage.deleteRuleButton(0, 1).click();

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(projectCoursesConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(0);
    await expect(projectCoursesConfiguratorPage.selectOperatorSelect(0, 1).getLocator).toHaveCount(0);
  });

  test('#ID-118358 Кто будет проверять. Изменение условия', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.CHECKED,
    });
    const dataRule1 = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const dataRule2 = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule1),
          logicalOperatorId: null,
        },
        {
          value: new Models.EvaluationRuleValueRequest(dataRule2),
          logicalOperatorId: DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum),
        },
      ],
    });
    await apiHelper.systemAdmin.saveEvaluationRulesForGlobalCourseGoal(goalCourse.courseGoals[0].globalCourseGoalId, schema.ConditionType.CHECKED, [
      group,
    ]);
    await projectCoursesConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCoursesConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectCoursesConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();

    await projectCoursesConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption('Level');
    expect(await projectCoursesConfiguratorPage.selectOperatorSelect(0, 0).getText()).toBe(' ');
    expect(await projectCoursesConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).getText()).toBe('');

    await projectCoursesConfiguratorPage
      .selectOperatorSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await projectCoursesConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(projectCoursesConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(1);
  });

  test('#ID-118362 Настройки команды. Сохранить команду с видом: "Случайный"', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.GROUP,
      assignmentType: TaskAssignmentEnum.GROUP,
      teamSettingTask: new Models.TaskTeamSettingsRequest(),
    });
    taskData = await apiHelper.createGitLabTask(taskModel);
    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.GROUP }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await projectCoursesConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectCoursesConfiguratorPage.getTeamCreateOptionSelect().chooseOption('Случайный');
    await expect(projectCoursesConfiguratorPage.getTeamLocationSelect().getLocator).toBeVisible();
    await projectCoursesConfiguratorPage.getTeamAmountMinInput().fill(`${GeneratorHelper.rangeNumber(3, 6)}`);
    await projectCoursesConfiguratorPage.getTeamAmountMaxInput().fill(`${GeneratorHelper.rangeNumber(6, 15)}`);

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-118361 Настройки команды. Сохранить команду с видом: "Ручной"', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.GROUP,
      assignmentType: TaskAssignmentEnum.GROUP,
      teamSettingTask: new Models.TaskTeamSettingsRequest({ teamCreateOption: TeamCreateOptionEnum.RANDOM }),
    });
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.GROUP }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await projectCoursesConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectCoursesConfiguratorPage.getTeamCreateOptionSelect().chooseOption('Ручной');
    await expect(projectCoursesConfiguratorPage.getTeamLocationSelect().getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.getTeamLocationSelect().chooseOption(DataHelper.getRandomElement(['Параллель', 'Ручной']));
    await projectCoursesConfiguratorPage.getTeamAmountMinInput().fill(`${GeneratorHelper.rangeNumber(3, 6)}`);
    await projectCoursesConfiguratorPage.getTeamAmountMaxInput().fill(`${GeneratorHelper.rangeNumber(6, 15)}`);

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-118436 Настройки команды. Включить капитуляцию с проекта', async ({ projectCoursesConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.GROUP,
      assignmentType: TaskAssignmentEnum.GROUP,
      teamSettingTask: new Models.TaskTeamSettingsRequest(),
    });
    taskData = await apiHelper.createGitLabTask(taskModel);

    projectData = await apiHelper.createProject([taskData.id], new ModuleMetaRequest({ executionType: schema.ModuleExecutionType.GROUP }));
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await projectCoursesConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectCoursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectCoursesConfiguratorPage.getEnableSurrenderSwitch().getLocator).toBeEnabled();
    await expect(projectCoursesConfiguratorPage.getSurrenderDaysInput().getLocator).toBeHidden();

    await projectCoursesConfiguratorPage.getEnableSurrenderSwitch().click();
    await expect(projectCoursesConfiguratorPage.getSurrenderDaysInput().getLocator).toBeVisible();
    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeDisabled();

    await projectCoursesConfiguratorPage.getSurrenderDaysInput().fill(`${GeneratorHelper.rangeNumber(1, 9)}`);

    await expect(projectCoursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCoursesConfiguratorPage.headerSaveButton.click();
    expect(await projectCoursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });
});
