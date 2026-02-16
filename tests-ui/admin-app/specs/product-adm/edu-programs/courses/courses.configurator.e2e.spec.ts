import { expect, test } from '../../../../fixtures/employee.fixtures';
import * as Models from '../../../../../../tests-api/model/request';
import { AUTH_DATA } from '../../../../../../utils/data';
import * as schema from '../../../../../../utils/graphql/generated/schema.generated';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';

const toastMessage = { successMessage: 'Правила конструктора сохранены', copyBlockMessage: 'Условия скопированы в буфер обмена' };

test.describe('Администратор продукта → Образовательные программы → Курсы -> Конструктор правил проекта', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-44699 Переход на страницу управления конструктов проекта', async ({ coursesCardPage, projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

    await coursesCardPage.openPlanCoursesCard(goalCourse.globalCourseId);
    await coursesCardPage.projectItemConstructorsIconButton(projectData.title).click();

    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectCourseCfgPage.tabRulesButton('performing').getLocator).toHaveText('Кто будет выполнять');
    await expect(projectCourseCfgPage.tabRulesButton('checked').getLocator).toHaveText('Кто будет проверять');
  });

  test('#ID-88024 Кто будет выполнять. Добавление условия', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectCourseCfgPage.addRuleButton(0, 0).click();

    await projectCourseCfgPage.mainFieldValueSelect(0, 1).chooseOption('Level');
    await projectCourseCfgPage
      .selectOperatorSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectCourseCfgPage
      .ruleValueDropdownSingleSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectCourseCfgPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();
  });

  test('#ID-88026 Кто будет выполнять. Отменить', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCourseCfgPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.addRuleSectionButton.click();

    await projectCourseCfgPage.mainFieldValueSelect(1, 0).chooseOption(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').name);
    await projectCourseCfgPage
      .selectOperatorSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectCourseCfgPage
      .ruleValueDropdownSingleSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectCourseCfgPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.undoRuleBlockButton.click();

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeDisabled();
    await expect(projectCourseCfgPage.undoRuleBlockButton.getLocator).toHaveCount(0);
    await expect(projectCourseCfgPage.ruleGroupElement(1).getLocator).toHaveCount(0);
  });

  test('#ID-88031 Кто будет выполнять. Сохранить новое правило', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

    const rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.PERFORMING,
    });
    await projectCourseCfgPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectCourseCfgPage.addRuleSectionButton.getLocator).toBeEnabled();

    await projectCourseCfgPage.addRuleSectionButton.click();
    const numberRuleWithoutSubf = DataHelper.getRandomElement(
      rulesInfo.filter((value) => value.valueType === schema.ClauseValueTypeEnum.NUMBER && value.subFields!.length === 0),
    );
    await projectCourseCfgPage.mainFieldValueSelect(0, 0).chooseOption(numberRuleWithoutSubf.name);
    await projectCourseCfgPage.selectOperatorSelect(0, 0).chooseOption(DataHelper.getRandomElement(numberRuleWithoutSubf.operators));
    await expect(projectCourseCfgPage.ruleValueTextFieldInput(0, 0).getLocator).toBeEnabled();
    await projectCourseCfgPage.ruleValueTextFieldInput(0, 0).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCourseCfgPage.addRuleButton(0, 0).click();
    await projectCourseCfgPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    const numberRuleWithSubf = DataHelper.getRandomElement(
      rulesInfo.filter((value) => value.valueType === schema.ClauseValueTypeEnum.NUMBER && value.subFields!.length > 0),
    );
    await projectCourseCfgPage.mainFieldValueSelect(0, 1).chooseOption(numberRuleWithSubf.name);
    await projectCourseCfgPage.subFieldValueSelect(0, 1).chooseOption(DataHelper.getRandomElement(numberRuleWithSubf.subFields!).value!);
    await projectCourseCfgPage.selectOperatorSelect(0, 1).chooseOption(DataHelper.getRandomElement(numberRuleWithSubf.operators));
    await expect(projectCourseCfgPage.ruleValueTextFieldInput(0, 1).getLocator).toBeEnabled();
    await projectCourseCfgPage.ruleValueTextFieldInput(0, 1).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCourseCfgPage.addRuleButton(0, 1).click();
    await projectCourseCfgPage.logicalOperatorInGroupSelect(0, 1).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    const selectRuleWithoutSubf = DataHelper.getRandomElement(
      rulesInfo.filter((value) => value.valueType === schema.ClauseValueTypeEnum.SELECT && value.subFields!.length === 0),
    );
    await projectCourseCfgPage.mainFieldValueSelect(0, 2).chooseOption(selectRuleWithoutSubf.name);
    await projectCourseCfgPage.selectOperatorSelect(0, 2).chooseOption(DataHelper.getRandomElement(selectRuleWithoutSubf.operators));
    await projectCourseCfgPage.ruleValueDropdownSingleSelect(0, 2).chooseOption(DataHelper.getRandomElement(selectRuleWithoutSubf.values!).value!);

    await projectCourseCfgPage.addRuleButton(0, 2).click();
    await projectCourseCfgPage.logicalOperatorInGroupSelect(0, 2).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    const selectMultRuleWithoutSubf = DataHelper.getRandomElement(
      rulesInfo.filter((value) => value.valueType === schema.ClauseValueTypeEnum.SELECT_MULTIPLE && value.subFields!.length > 1),
    );
    await projectCourseCfgPage.mainFieldValueSelect(0, 3).chooseOption(selectMultRuleWithoutSubf.name);
    await projectCourseCfgPage.subFieldValueSelect(0, 3).chooseOption(DataHelper.getRandomElement(selectMultRuleWithoutSubf.subFields!).value!);
    await projectCourseCfgPage.selectOperatorSelect(0, 3).chooseOption(DataHelper.getRandomElement(selectMultRuleWithoutSubf.operators));
    await projectCourseCfgPage
      .ruleValueComboboxMultipleSelect(0, 3)
      .chooseOption(DataHelper.getRandomElement(selectMultRuleWithoutSubf.values!).value!);

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();
  });

  test('#ID-88034 Кто будет выполнять. Копировать и вставить блок', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCourseCfgPage.copyRuleBlockButton(0).getLocator).toBeVisible();
    await projectCourseCfgPage.copyRuleBlockButton(0).click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.copyBlockMessage).getLocator).toBeVisible();
    expect(await projectCourseCfgPage.getClipboardText()).not.toBeUndefined();

    await projectCourseCfgPage.pasteRulesButton.click();
    await expect(projectCourseCfgPage.ruleGroupElement(1).getLocator).toHaveCount(1);

    await projectCourseCfgPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));
    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
  });

  test('#ID-88032 Кто будет выполнять. Удаление условия', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCourseCfgPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectCourseCfgPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();
    await expect(projectCourseCfgPage.ruleElement(0, 1).getLocator).toBeVisible();
    await projectCourseCfgPage.deleteRuleButton(0, 1).click();

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();

    await expect(projectCourseCfgPage.ruleElement(0, 1).getLocator).toHaveCount(0);
    await expect(projectCourseCfgPage.selectOperatorSelect(0, 1).getLocator).toHaveCount(0);
  });

  test('#ID-88035 Кто будет выполнять. Изменение условия', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({
        executionType: DataHelper.getRandomElement([schema.ModuleExecutionType.INDIVIDUAL, schema.ModuleExecutionType.EXAM]),
      }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'performing');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCourseCfgPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectCourseCfgPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();

    await projectCourseCfgPage.mainFieldValueSelect(0, 0).chooseOption('Level');
    expect(await projectCourseCfgPage.selectOperatorSelect(0, 0).getText()).toBe(' ');
    expect(await projectCourseCfgPage.ruleValueDropdownSingleSelect(0, 0).getText()).toBe('');

    await projectCourseCfgPage
      .selectOperatorSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectCourseCfgPage
      .ruleValueDropdownSingleSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();

    await expect(projectCourseCfgPage.ruleElement(0, 1).getLocator).toHaveCount(1);
  });

  test('#ID-118349 Кто будет проверять. Добавление условия', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectCourseCfgPage.addRuleButton(0, 0).click();

    await projectCourseCfgPage.mainFieldValueSelect(0, 1).chooseOption('Level');
    await projectCourseCfgPage
      .selectOperatorSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectCourseCfgPage
      .ruleValueDropdownSingleSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectCourseCfgPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();
  });

  test('#ID-118419 Кто будет проверять. Отменить', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });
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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectCourseCfgPage.addRuleSectionButton.getLocator).toBeEnabled();

    await projectCourseCfgPage.addRuleSectionButton.click();

    await projectCourseCfgPage.mainFieldValueSelect(1, 0).chooseOption(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').name);
    await projectCourseCfgPage
      .selectOperatorSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectCourseCfgPage
      .ruleValueDropdownSingleSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await projectCourseCfgPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.undoRuleBlockButton.click();

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeDisabled();
    await expect(projectCourseCfgPage.undoRuleBlockButton.getLocator).toHaveCount(0);
    await expect(projectCourseCfgPage.ruleGroupElement(1).getLocator).toHaveCount(0);
  });

  test('#ID-118351 Кто будет проверять. Сохранить новое правило', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

    let rulesInfo = await apiHelper.systemAdmin.loadEvaluationRuleFieldOptions({
      courseGoalId: projectData.id,
      conditionType: schema.ConditionType.CHECKED,
    });
    const excludedNames = ['Level', 'Class', 'Parallel', 'Campus', 'Student'];
    rulesInfo = rulesInfo.filter((rule) => !excludedNames.includes(rule.name?.trim() ?? ''));

    await projectCourseCfgPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCourseCfgPage.addRuleSectionButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.addRuleSectionButton.click();

    const numberRuleWithoutSubf = DataHelper.getRandomElement(
      rulesInfo.filter((value) => value.valueType === schema.ClauseValueTypeEnum.NUMBER && value.subFields!.length === 0),
    );
    await projectCourseCfgPage.mainFieldValueSelect(0, 0).chooseOption(numberRuleWithoutSubf.name);
    await projectCourseCfgPage.selectOperatorSelect(0, 0).chooseOption(DataHelper.getRandomElement(numberRuleWithoutSubf.operators));
    await expect(projectCourseCfgPage.ruleValueTextFieldInput(0, 0).getLocator).toBeEnabled();
    await projectCourseCfgPage.ruleValueTextFieldInput(0, 0).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCourseCfgPage.addRuleButton(0, 0).click();
    await projectCourseCfgPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    const numberRuleWithSubf = DataHelper.getRandomElement(
      rulesInfo.filter((value) => value.valueType === schema.ClauseValueTypeEnum.NUMBER && value.subFields!.length > 0),
    );
    await projectCourseCfgPage.mainFieldValueSelect(0, 1).chooseOption(numberRuleWithSubf.name);
    await projectCourseCfgPage.subFieldValueSelect(0, 1).chooseOption(DataHelper.getRandomElement(numberRuleWithSubf.subFields!).value!);
    await projectCourseCfgPage.selectOperatorSelect(0, 1).chooseOption(DataHelper.getRandomElement(numberRuleWithSubf.operators));
    await expect(projectCourseCfgPage.ruleValueTextFieldInput(0, 1).getLocator).toBeEnabled();
    await projectCourseCfgPage.ruleValueTextFieldInput(0, 1).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await projectCourseCfgPage.addRuleButton(0, 1).click();
    await projectCourseCfgPage.logicalOperatorInGroupSelect(0, 1).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    const selectRuleWithoutSubf = DataHelper.getRandomElement(
      rulesInfo.filter((value) => value.valueType === schema.ClauseValueTypeEnum.SELECT && value.subFields!.length === 0),
    );
    await projectCourseCfgPage.mainFieldValueSelect(0, 2).chooseOption(selectRuleWithoutSubf.name);
    await projectCourseCfgPage.selectOperatorSelect(0, 2).chooseOption(DataHelper.getRandomElement(selectRuleWithoutSubf.operators));
    await projectCourseCfgPage.ruleValueDropdownSingleSelect(0, 2).chooseOption(DataHelper.getRandomElement(selectRuleWithoutSubf.values!).value!);

    await projectCourseCfgPage.addRuleButton(0, 2).click();
    await projectCourseCfgPage.logicalOperatorInGroupSelect(0, 2).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    const selectMultRuleWithSubf = DataHelper.getRandomElement(
      rulesInfo.filter((value) => value.valueType === schema.ClauseValueTypeEnum.SELECT_MULTIPLE && value.subFields!.length > 1),
    );
    await projectCourseCfgPage.mainFieldValueSelect(0, 3).chooseOption(selectMultRuleWithSubf.name);
    await projectCourseCfgPage.subFieldValueSelect(0, 3).chooseOption(DataHelper.getRandomElement(selectMultRuleWithSubf.subFields!).value!);
    await projectCourseCfgPage.selectOperatorSelect(0, 3).chooseOption(DataHelper.getRandomElement(selectMultRuleWithSubf.operators));
    await projectCourseCfgPage.ruleValueComboboxMultipleSelect(0, 3).chooseOption(DataHelper.getRandomElement(selectMultRuleWithSubf.values!).value!);

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();
  });

  test('#ID-118420 Кто будет проверять. Копировать и вставить блок', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCourseCfgPage.copyRuleBlockButton(0).getLocator).toBeVisible();
    await projectCourseCfgPage.copyRuleBlockButton(0).click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.copyBlockMessage).getLocator).toBeVisible();
    expect(await projectCourseCfgPage.getClipboardText()).not.toBeUndefined();

    await projectCourseCfgPage.pasteRulesButton.click();
    await expect(projectCourseCfgPage.ruleGroupElement(1).getLocator).toHaveCount(1);

    await projectCourseCfgPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));
    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
  });

  test('#ID-118357 Кто будет проверять. Удаление условия', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCourseCfgPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectCourseCfgPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();
    await expect(projectCourseCfgPage.ruleElement(0, 1).getLocator).toBeVisible();
    await projectCourseCfgPage.deleteRuleButton(0, 1).click();

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();

    await expect(projectCourseCfgPage.ruleElement(0, 1).getLocator).toHaveCount(0);
    await expect(projectCourseCfgPage.selectOperatorSelect(0, 1).getLocator).toHaveCount(0);
  });

  test('#ID-118358 Кто будет проверять. Изменение условия', async ({ projectCourseCfgPage, apiHelper }) => {
    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject(
      [taskData.id],
      new Models.ModuleMetaRequest({ executionType: schema.ModuleExecutionType.INDIVIDUAL }),
    );
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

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
    await projectCourseCfgPage.openProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'checked');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await expect(projectCourseCfgPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(projectCourseCfgPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();

    await projectCourseCfgPage.mainFieldValueSelect(0, 0).chooseOption('Level');
    expect(await projectCourseCfgPage.selectOperatorSelect(0, 0).getText()).toBe(' ');
    expect(await projectCourseCfgPage.ruleValueDropdownSingleSelect(0, 0).getText()).toBe('');

    await projectCourseCfgPage
      .selectOperatorSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators));
    await projectCourseCfgPage
      .ruleValueDropdownSingleSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();

    await expect(projectCourseCfgPage.ruleElement(0, 1).getLocator).toHaveCount(1);
  });

  test('#ID-118362 Настройки команды. Сохранить команду с видом: "Случайный"', async ({ projectCourseCfgPage, apiHelper }) => {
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
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

    await projectCourseCfgPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectCourseCfgPage.getTeamCreateOptionSelect().chooseOption('Случайный');
    await expect(projectCourseCfgPage.getTeamLocationSelect().getLocator).toBeVisible();
    await projectCourseCfgPage.getTeamAmountMinInput().fill(`${GeneratorHelper.rangeNumber(3, 6)}`);
    await projectCourseCfgPage.getTeamAmountMaxInput().fill(`${GeneratorHelper.rangeNumber(6, 15)}`);

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();
  });

  test('#ID-118361 Настройки команды. Сохранить команду с видом: "Ручной"', async ({ projectCourseCfgPage, apiHelper }) => {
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
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

    await projectCourseCfgPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);

    await projectCourseCfgPage.getTeamCreateOptionSelect().chooseOption('Ручной');
    await expect(projectCourseCfgPage.getTeamLocationSelect().getLocator).toBeEnabled();
    await projectCourseCfgPage.getTeamLocationSelect().chooseOption(DataHelper.getRandomElement(['Параллель', 'Класс']));
    await projectCourseCfgPage.getTeamAmountMinInput().fill(`${GeneratorHelper.rangeNumber(3, 6)}`);
    await projectCourseCfgPage.getTeamAmountMaxInput().fill(`${GeneratorHelper.rangeNumber(6, 15)}`);

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();
  });

  test('#ID-118436 Настройки команды. Включить капитуляцию с проекта', async ({ projectCourseCfgPage, apiHelper }) => {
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
    const goalCourse = await apiHelper.createGlobalCourse({ projectDataId: projectData.id });

    await projectCourseCfgPage.openGroupProjectConfiguratorPage(goalCourse.courseGoals[0].globalCourseGoalId, 'team');
    await expect(projectCourseCfgPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
    await expect(projectCourseCfgPage.getEnableSurrenderSwitch().getLocator).toBeEnabled();
    await expect(projectCourseCfgPage.getSurrenderDaysInput().getLocator).toBeHidden();

    await projectCourseCfgPage.getEnableSurrenderSwitch().click();
    await expect(projectCourseCfgPage.getSurrenderDaysInput().getLocator).toBeVisible();
    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeDisabled();

    await projectCourseCfgPage.getSurrenderDaysInput().fill(`${GeneratorHelper.rangeNumber(1, 9)}`);

    await expect(projectCourseCfgPage.headerSaveButton.getLocator).toBeEnabled();
    await projectCourseCfgPage.headerSaveButton.click();
    await expect(projectCourseCfgPage.base.toastBlock(toastMessage.successMessage).getLocator).toBeVisible();
  });
});
