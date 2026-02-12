import { expect, test } from '../../../../fixtures/employee.fixtures';
import * as Models from '../../../../../../tests-api/model/request';
import { AUTH_DATA } from '../../../../../../utils/data';
import * as schema from '../../../../../../utils/graphql/generated/schema.generated';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';

let courseData: { id: string; title: string };
const toastMessage = { successMessage: 'Правила конструктора сохранены', copyBlockMessage: 'Условия скопированы в буфер обмена' };

test.describe('Администратор продукта → Образовательные программы → Курсы -> Конструктор правил проекта', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
    const courseModel = new Models.CourseMetaRequest({ courseType: schema.CourseType.INTENSIVE });
    courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);
  });

  test('#ID-44699 Переход на страницу управления конструктов проекта', async ({ coursesCardPage, projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await coursesCardPage.projectItemConstructorsIconButton(projectData.title).click();

    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectConfiguratorPage.tabRulesButton('performing').getLocator).toHaveText('Кто будет выполнять');
    await expect(projectConfiguratorPage.tabRulesButton('checked').getLocator).toHaveText('Кто будет проверять');
  });

  test('#ID-88024 Кто будет выполнять. Добавление условия', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectConfiguratorPage.addRuleButton(0, 0).click();

    await projectConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption('Level');
    await projectConfiguratorPage
      .selectOperatorSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-88026 Кто будет выполнять. Отменить', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.addRuleSectionButton.click();

    await projectConfiguratorPage.mainFieldValueSelect(1, 0).chooseOption(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').name);
    await projectConfiguratorPage
      .selectOperatorSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectConfiguratorPage
      .ruleValueDropdownSingleSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.undoRuleBlockButton.click();

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeDisabled();
    await expect(projectConfiguratorPage.undoRuleBlockButton.getLocator).toHaveCount(0);
    await expect(projectConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(0);
  });

  test('#ID-88031 Кто будет выполнять. Сохранить новое правило', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.PERFORMING,
    });

    const dataLevelRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const dataSkillRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Skill');
    const dataDaysCourseRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Days on the course');
    const dataProjectStatusRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Projects in status');
    const dataXpRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'XP');
    const dataProjectClusterRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Project Cluster in status');

    await projectConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.addRuleSectionButton.click();

    await projectConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption(dataLevelRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.operators));
    await projectConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.values!).value!);

    await projectConfiguratorPage.addRuleButton(0, 0).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption(dataSkillRule.name);
    await projectConfiguratorPage.subFieldValueSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.subFields!).value!);
    await projectConfiguratorPage.selectOperatorSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.operators));
    await expect(projectConfiguratorPage.ruleValueTextFieldInput(0, 1).getLocator).toBeEnabled();
    await projectConfiguratorPage.ruleValueTextFieldInput(0, 1).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectConfiguratorPage.addRuleButton(0, 1).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 1).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 2).chooseOption(dataDaysCourseRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 2).chooseOption(DataHelper.getRandomElement(dataDaysCourseRule.operators));
    await expect(projectConfiguratorPage.ruleValueTextFieldInput(0, 2).getLocator).toBeEditable();
    await projectConfiguratorPage.ruleValueTextFieldInput(0, 2).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectConfiguratorPage.addRuleButton(0, 2).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 2).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 3).chooseOption(dataProjectStatusRule.name);
    await projectConfiguratorPage.subFieldValueSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.subFields!).value!);
    await projectConfiguratorPage.selectOperatorSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.operators));
    await projectConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 3)
      .chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.values!).value!);

    await projectConfiguratorPage.addRuleButton(0, 3).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 3).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 4).chooseOption(dataXpRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 4).chooseOption(DataHelper.getRandomElement(dataXpRule.operators));
    await expect(projectConfiguratorPage.ruleValueTextFieldInput(0, 4).getLocator).toBeEnabled();
    await projectConfiguratorPage.ruleValueTextFieldInput(0, 4).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectConfiguratorPage.addRuleButton(0, 4).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 4).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 5).chooseOption(dataProjectClusterRule.name);
    await projectConfiguratorPage.subFieldValueSelect(0, 5).chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.subFields!).value!);
    await projectConfiguratorPage.selectOperatorSelect(0, 5).chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.operators));
    await projectConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 5)
      .chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.values!).value!);

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-88034 Кто будет выполнять. Копировать и вставить блок', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.copyRuleBlockButton(0).getLocator).toBeVisible();
    await projectConfiguratorPage.copyRuleBlockButton(0).click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.copyBlockMessage);
    expect(await projectConfiguratorPage.getClipboardText()).not.toBeUndefined();

    await projectConfiguratorPage.pasteRulesButton.click();
    await expect(projectConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(1);

    await projectConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));
    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
  });

  test('#ID-88032 Кто будет выполнять. Удаление условия', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();
    await expect(projectConfiguratorPage.ruleElement(0, 1).getLocator).toBeVisible();
    await projectConfiguratorPage.deleteRuleButton(0, 1).click();

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(projectConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(0);
    await expect(projectConfiguratorPage.selectOperatorSelect(0, 1).getLocator).toHaveCount(0);
  });

  test('#ID-88035 Кто будет выполнять. Изменение условия', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();

    await projectConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption('Level');
    expect(await projectConfiguratorPage.selectOperatorSelect(0, 0).getText()).toBe(' ');
    expect(await projectConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).getText()).toBe('');

    await projectConfiguratorPage
      .selectOperatorSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(projectConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(1);
  });

  test('#ID-118349 Кто будет проверять. Добавление условия', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectConfiguratorPage.addRuleButton(0, 0).click();

    await projectConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption('Level');
    await projectConfiguratorPage
      .selectOperatorSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-118419 Кто будет проверять. Отменить', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();

    await projectConfiguratorPage.addRuleSectionButton.click();

    await projectConfiguratorPage.mainFieldValueSelect(1, 0).chooseOption(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').name);
    await projectConfiguratorPage
      .selectOperatorSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectConfiguratorPage
      .ruleValueDropdownSingleSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.undoRuleBlockButton.click();

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeDisabled();
    await expect(projectConfiguratorPage.undoRuleBlockButton.getLocator).toHaveCount(0);
    await expect(projectConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(0);
  });

  test('#ID-118351 Кто будет проверять. Сохранить новое правило', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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

    await projectConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.addRuleSectionButton.click();

    await projectConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption(dataLevelRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.operators));
    await projectConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.values!).value!);

    await projectConfiguratorPage.addRuleButton(0, 0).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption(dataSkillRule.name);
    await projectConfiguratorPage.subFieldValueSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.subFields!).value!);
    await projectConfiguratorPage.selectOperatorSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.operators));
    await expect(projectConfiguratorPage.ruleValueTextFieldInput(0, 1).getLocator).toBeEnabled();
    await projectConfiguratorPage.ruleValueTextFieldInput(0, 1).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectConfiguratorPage.addRuleButton(0, 1).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 1).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 2).chooseOption(dataDaysCourseRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 2).chooseOption(DataHelper.getRandomElement(dataDaysCourseRule.operators));
    await expect(projectConfiguratorPage.ruleValueTextFieldInput(0, 2).getLocator).toBeEditable();
    await projectConfiguratorPage.ruleValueTextFieldInput(0, 2).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectConfiguratorPage.addRuleButton(0, 2).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 2).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 3).chooseOption(dataProjectStatusRule.name);
    await projectConfiguratorPage.subFieldValueSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.subFields!).value!);
    await projectConfiguratorPage.selectOperatorSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.operators));
    await projectConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 3)
      .chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.values!).value!);

    await projectConfiguratorPage.addRuleButton(0, 3).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 3).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 4).chooseOption(dataXpRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 4).chooseOption(DataHelper.getRandomElement(dataXpRule.operators));
    await expect(projectConfiguratorPage.ruleValueTextFieldInput(0, 4).getLocator).toBeEnabled();
    await projectConfiguratorPage.ruleValueTextFieldInput(0, 4).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectConfiguratorPage.addRuleButton(0, 4).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 4).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 5).chooseOption(dataProjectClusterRule.name);
    await projectConfiguratorPage.subFieldValueSelect(0, 5).chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.subFields!).value!);
    await projectConfiguratorPage.selectOperatorSelect(0, 5).chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.operators));
    await projectConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 5)
      .chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.values!).value!);

    await projectConfiguratorPage.addRuleButton(0, 5).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 5).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 6).chooseOption(dataAllowReerRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 6).chooseOption(DataHelper.getRandomElement(dataAllowReerRule.operators));
    await projectConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 6)
      .findAndChooseOption(DataHelper.getRandomElement(dataAllowReerRule.values!).value!);

    await projectConfiguratorPage.addRuleButton(0, 6).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 6).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 7).chooseOption(dataDaysSinceEvulationRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 7).chooseOption(DataHelper.getRandomElement(dataDaysSinceEvulationRule.operators));
    await expect(projectConfiguratorPage.ruleValueTextFieldInput(0, 7).getLocator).toBeEnabled();
    await projectConfiguratorPage.ruleValueTextFieldInput(0, 7).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectConfiguratorPage.addRuleButton(0, 7).click();
    await projectConfiguratorPage.logicalOperatorInGroupSelect(0, 7).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await projectConfiguratorPage.mainFieldValueSelect(0, 8).chooseOption(dataNumbersCheckRule.name);
    await projectConfiguratorPage.selectOperatorSelect(0, 8).chooseOption(DataHelper.getRandomElement(dataNumbersCheckRule.operators));
    await expect(projectConfiguratorPage.ruleValueTextFieldInput(0, 8).getLocator).toBeEnabled();
    await projectConfiguratorPage.ruleValueTextFieldInput(0, 8).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-118420 Кто будет проверять. Копировать и вставить блок', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.copyRuleBlockButton(0).getLocator).toBeVisible();
    await projectConfiguratorPage.copyRuleBlockButton(0).click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.copyBlockMessage);
    expect(await projectConfiguratorPage.getClipboardText()).not.toBeUndefined();

    await projectConfiguratorPage.pasteRulesButton.click();
    await expect(projectConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(1);

    await projectConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));
    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
  });

  test('#ID-118357 Кто будет проверять. Удаление условия', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();
    await expect(projectConfiguratorPage.ruleElement(0, 1).getLocator).toBeVisible();
    await projectConfiguratorPage.deleteRuleButton(0, 1).click();

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(projectConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(0);
    await expect(projectConfiguratorPage.selectOperatorSelect(0, 1).getLocator).toHaveCount(0);
  });

  test('#ID-118358 Кто будет проверять. Изменение условия', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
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
    await projectConfiguratorPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();

    await projectConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption('Level');
    expect(await projectConfiguratorPage.selectOperatorSelect(0, 0).getText()).toBe(' ');
    expect(await projectConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).getText()).toBe('');

    await projectConfiguratorPage
      .selectOperatorSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(projectConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(1);
  });

  test('#ID-118362 Настройки команды. Сохранить команду с видом: "Случайный"', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: schema.ModuleExecutionType.GROUP,
      assignmentType: schema.TaskAssignmentEnum.GROUP,
      teamSettingTask: new Models.TaskTeamSettingsRequest(),
    });
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.GROUP }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await projectConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectConfiguratorPage.getTeamCreateOptionSelect().chooseOption('Случайный');
    await expect(projectConfiguratorPage.getTeamLocationSelect().getLocator).toBeVisible();
    await projectConfiguratorPage.getTeamAmountMinInput().fill(`${GeneratorHelper.rangeNumber(3, 6)}`);
    await projectConfiguratorPage.getTeamAmountMaxInput().fill(`${GeneratorHelper.rangeNumber(6, 15)}`);

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-118361 Настройки команды. Сохранить команду с видом: "Ручной"', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: schema.ModuleExecutionType.GROUP,
      assignmentType: schema.TaskAssignmentEnum.GROUP,
      teamSettingTask: new Models.TaskTeamSettingsRequest({ teamCreateOption: schema.TeamCreateOptionEnum.RANDOM }),
    });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.GROUP }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await projectConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectConfiguratorPage.getTeamCreateOptionSelect().chooseOption('Ручной');
    await expect(projectConfiguratorPage.getTeamLocationSelect().getLocator).toBeEnabled();
    await projectConfiguratorPage.getTeamLocationSelect().chooseOption(DataHelper.getRandomElement(['Параллель', 'Класс']));
    await projectConfiguratorPage.getTeamAmountMinInput().fill(`${GeneratorHelper.rangeNumber(3, 6)}`);
    await projectConfiguratorPage.getTeamAmountMaxInput().fill(`${GeneratorHelper.rangeNumber(6, 15)}`);

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-118436 Настройки команды. Включить капитуляцию с проекта', async ({ projectConfiguratorPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: schema.ModuleExecutionType.GROUP,
      assignmentType: schema.TaskAssignmentEnum.GROUP,
      teamSettingTask: new Models.TaskTeamSettingsRequest(),
    });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.GROUP }),
    );
    const courseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const goalCourse = await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, schema.DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await projectConfiguratorPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectConfiguratorPage.getEnableSurrenderSwitch().getLocator).toBeEnabled();
    await expect(projectConfiguratorPage.getSurrenderDaysInput().getLocator).toBeHidden();

    await projectConfiguratorPage.getEnableSurrenderSwitch().click();
    await expect(projectConfiguratorPage.getSurrenderDaysInput().getLocator).toBeVisible();
    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeDisabled();

    await projectConfiguratorPage.getSurrenderDaysInput().fill(`${GeneratorHelper.rangeNumber(1, 9)}`);

    await expect(projectConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await projectConfiguratorPage.headerSaveButton.click();
    expect(await projectConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });
});
