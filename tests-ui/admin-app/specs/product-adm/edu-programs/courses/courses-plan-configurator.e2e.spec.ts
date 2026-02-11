import { expect, test } from '../../../../fixtures/employee.fixtures';
import * as Models from '../../../../../../tests-api/model/request';
import { AUTH_DATA } from '../../../../../../utils/data';
import * as schema from '../../../../../../utils/graphql/generated/schema.generated';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';

let courseData: { id: string; title: string };
let rulesInfo: {
  id: string;
  name: string;
  valueType: schema.ClauseValueTypeEnum;
  values?: schema.KeyValue[] | null;
  subFields?: schema.KeyValue[] | null;
  operators?: string[];
}[];

const toastMessage = { successMessage: 'Правила конструктора сохранены', copyBlockMessage: 'Условия скопированы в буфер обмена' };

test.describe('Администратор продукта → Образовательные программы → Курсы -> Конструктор правил', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
    const courseModel = new Models.CourseMetaRequest({ courseType: schema.CourseType.INTENSIVE });
    courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);
    rulesInfo = await apiHelper.systemAdmin.loadEvaluationCourseRuleFieldOptions(
      courseData.id,
      schema.PlanTypeForCondition.GLOBAL_COURSE_OUT_OF_PLAN,
    );
  });

  test('#ID-118209 Переход на страницу управления правилами курса', async ({ coursesConfiguratorPage, coursesPage }) => {
    await coursesPage.openPlanCourses();

    await coursesPage.base.filterSearchBarField.fill(courseData.title);
    await expect(coursesPage.courseItemBlock(courseData.title).getLocator).toBeVisible();

    await coursesPage.courseItemConstructorButton(courseData.title).click();
    await expect(coursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${courseData.title}`);
  });

  test('#ID-87946 Удаление условия', async ({ coursesConfiguratorPage, apiHelper }) => {
    const dataRule = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: null,
        },
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: schema.LogicalLinkTypeEnum.AND,
        },
      ],
    });
    await apiHelper.course.saveCourseEvaluationRulesWithoutPlan(courseData.id, schema.ConditionType.PERFORMING, [group]);
    await coursesConfiguratorPage.openCoursesConfiguratorPage(courseData.id);

    await expect(coursesConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(coursesConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();
    await expect(coursesConfiguratorPage.ruleElement(0, 1).getLocator).toBeVisible();
    await coursesConfiguratorPage.deleteRuleButton(0, 1).click();

    await expect(coursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await coursesConfiguratorPage.headerSaveButton.click();
    expect(await coursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(coursesConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(0);
    await expect(coursesConfiguratorPage.selectOperatorSelect(0, 1).getLocator).toHaveCount(0);
  });

  test('#ID-87945 Изменение условия', async ({ coursesConfiguratorPage, apiHelper }) => {
    const dataRule = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: null,
        },
      ],
    });

    await apiHelper.course.saveCourseEvaluationRulesWithoutPlan(courseData.id, schema.ConditionType.PERFORMING, [group]);
    await coursesConfiguratorPage.openCoursesConfiguratorPage(courseData.id);

    await expect(coursesConfiguratorPage.ruleElement(0, 0).getLocator).toBeVisible();
    await expect(coursesConfiguratorPage.selectOperatorSelect(0, 0).getLocator).toBeVisible();

    await coursesConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption('Level');
    expect(await coursesConfiguratorPage.selectOperatorSelect(0, 0).getText()).toBe(' ');
    expect(await coursesConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).getText()).toBe('');

    await coursesConfiguratorPage
      .selectOperatorSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await coursesConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);

    await expect(coursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await coursesConfiguratorPage.headerSaveButton.click();
    expect(await coursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);

    await expect(coursesConfiguratorPage.ruleElement(0, 1).getLocator).toHaveCount(0);
  });

  test('#ID-87947 Добавление условия', async ({ coursesConfiguratorPage, apiHelper }) => {
    const dataRule = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: null,
        },
      ],
    });

    await apiHelper.course.saveCourseEvaluationRulesWithoutPlan(courseData.id, schema.ConditionType.PERFORMING, [group]);
    await coursesConfiguratorPage.openCoursesConfiguratorPage(courseData.id);
    await coursesConfiguratorPage.addRuleButton(0, 0).click();

    await coursesConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption('Level');
    await coursesConfiguratorPage
      .selectOperatorSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await coursesConfiguratorPage
      .ruleValueDropdownSingleSelect(0, 1)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await coursesConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(coursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await coursesConfiguratorPage.headerSaveButton.click();
    expect(await coursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-87948 Новое правило', async ({ coursesConfiguratorPage }) => {
    const dataLevelRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Level');
    const dataSkillRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Skill');
    const dataDaysCourseRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Days on the course');
    const dataRetriesRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Retry is not available if project accepted/failed');
    const dataProjectStatusRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Projects in status');
    const dataXpRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'XP');
    const dataProjectClusterRule = DataHelper.getElementByProperty(rulesInfo, 'name', 'Project Cluster in status');

    await coursesConfiguratorPage.openCoursesConfiguratorPage(courseData.id);
    await expect(coursesConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await coursesConfiguratorPage.addRuleSectionButton.click();

    await coursesConfiguratorPage.mainFieldValueSelect(0, 0).chooseOption(dataLevelRule.name);
    await coursesConfiguratorPage.selectOperatorSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.operators!));
    await coursesConfiguratorPage.ruleValueDropdownSingleSelect(0, 0).chooseOption(DataHelper.getRandomElement(dataLevelRule.values!).value!);

    await coursesConfiguratorPage.addRuleButton(0, 0).click();
    await coursesConfiguratorPage.logicalOperatorInGroupSelect(0, 0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await coursesConfiguratorPage.mainFieldValueSelect(0, 1).chooseOption(dataSkillRule.name);
    await coursesConfiguratorPage.subFieldValueSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.subFields!).value!);
    await coursesConfiguratorPage.selectOperatorSelect(0, 1).chooseOption(DataHelper.getRandomElement(dataSkillRule.operators!));
    await expect(coursesConfiguratorPage.ruleValueTextFieldInput(0, 1).getLocator).toBeEnabled();
    await coursesConfiguratorPage.ruleValueTextFieldInput(0, 1).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await coursesConfiguratorPage.addRuleButton(0, 1).click();
    await coursesConfiguratorPage.logicalOperatorInGroupSelect(0, 1).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await coursesConfiguratorPage.mainFieldValueSelect(0, 2).chooseOption(dataDaysCourseRule.name);
    await coursesConfiguratorPage.selectOperatorSelect(0, 2).chooseOption(DataHelper.getRandomElement(dataDaysCourseRule.operators!));
    await expect(coursesConfiguratorPage.ruleValueTextFieldInput(0, 2).getLocator).toBeEditable();
    await coursesConfiguratorPage.ruleValueTextFieldInput(0, 2).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await coursesConfiguratorPage.addRuleButton(0, 2).click();
    await coursesConfiguratorPage.logicalOperatorInGroupSelect(0, 2).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await coursesConfiguratorPage.mainFieldValueSelect(0, 3).chooseOption(dataRetriesRule.name);
    await coursesConfiguratorPage.selectOperatorSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataRetriesRule.operators!));
    await coursesConfiguratorPage.ruleValueDropdownSingleSelect(0, 3).chooseOption(DataHelper.getRandomElement(dataRetriesRule.values!).value!);

    await coursesConfiguratorPage.addRuleButton(0, 3).click();
    await coursesConfiguratorPage.logicalOperatorInGroupSelect(0, 3).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await coursesConfiguratorPage.mainFieldValueSelect(0, 4).chooseOption(dataProjectStatusRule.name);
    await coursesConfiguratorPage.subFieldValueSelect(0, 4).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.subFields!).value!);
    await coursesConfiguratorPage.selectOperatorSelect(0, 4).chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.operators!));
    await coursesConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 4)
      .chooseOption(DataHelper.getRandomElement(dataProjectStatusRule.values!).value!);

    await coursesConfiguratorPage.addRuleButton(0, 4).click();
    await coursesConfiguratorPage.logicalOperatorInGroupSelect(0, 4).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await coursesConfiguratorPage.mainFieldValueSelect(0, 5).chooseOption(dataXpRule.name);
    await coursesConfiguratorPage.selectOperatorSelect(0, 5).chooseOption(DataHelper.getRandomElement(dataXpRule.operators!));
    await expect(coursesConfiguratorPage.ruleValueTextFieldInput(0, 5).getLocator).toBeEnabled();
    await coursesConfiguratorPage.ruleValueTextFieldInput(0, 5).fill(`${GeneratorHelper.rangeNumber(1, 100)}`);

    await coursesConfiguratorPage.addRuleButton(0, 5).click();
    await coursesConfiguratorPage.logicalOperatorInGroupSelect(0, 5).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await coursesConfiguratorPage.mainFieldValueSelect(0, 6).chooseOption(dataProjectClusterRule.name);
    await coursesConfiguratorPage.subFieldValueSelect(0, 6).chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.subFields!).value!);
    await coursesConfiguratorPage.selectOperatorSelect(0, 6).chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.operators!));
    await coursesConfiguratorPage
      .ruleValueComboboxMultipleSelect(0, 6)
      .chooseOption(DataHelper.getRandomElement(dataProjectClusterRule.values!).value!);

    await expect(coursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await coursesConfiguratorPage.headerSaveButton.click();
    expect(await coursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.successMessage);
  });

  test('#ID-87964 Отменить', async ({ coursesConfiguratorPage, apiHelper }) => {
    const dataRule = DataHelper.getElementByProperty(rulesInfo, 'valueType', schema.ClauseValueTypeEnum.NUMBER);
    const group = new Models.EvaluationRuleGroupRequest({
      rulesInGroup: [
        {
          value: new Models.EvaluationRuleValueRequest(dataRule),
          logicalOperatorId: null,
        },
      ],
    });

    await apiHelper.course.saveCourseEvaluationRulesWithoutPlan(courseData.id, schema.ConditionType.PERFORMING, [group]);
    await coursesConfiguratorPage.openCoursesConfiguratorPage(courseData.id);
    await expect(coursesConfiguratorPage.addRuleSectionButton.getLocator).toBeEnabled();
    await coursesConfiguratorPage.addRuleSectionButton.click();

    await coursesConfiguratorPage.mainFieldValueSelect(1, 0).chooseOption(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').name);
    await coursesConfiguratorPage
      .selectOperatorSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').operators!));
    await coursesConfiguratorPage
      .ruleValueDropdownSingleSelect(1, 0)
      .chooseOption(DataHelper.getRandomElement(DataHelper.getElementByProperty(rulesInfo, 'name', 'Level').values!).value!);
    await coursesConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));

    await expect(coursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
    await coursesConfiguratorPage.undoRuleBlockButton.click();

    await expect(coursesConfiguratorPage.headerSaveButton.getLocator).toBeDisabled();
    await expect(coursesConfiguratorPage.undoRuleBlockButton.getLocator).toHaveCount(0);
    await expect(coursesConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(0);
  });

  test('#ID-87965 Копировать вставить', async ({ coursesConfiguratorPage, apiHelper }) => {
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
    await apiHelper.course.saveCourseEvaluationRulesWithoutPlan(courseData.id, schema.ConditionType.PERFORMING, [group]);
    await coursesConfiguratorPage.openCoursesConfiguratorPage(courseData.id);
    await expect(coursesConfiguratorPage.copyRuleBlockButton(0).getLocator).toBeVisible();
    await coursesConfiguratorPage.copyRuleBlockButton(0).click();
    expect(await coursesConfiguratorPage.toastMessageTitleBlock.getText()).toEqual(toastMessage.copyBlockMessage);
    expect(await coursesConfiguratorPage.getClipboardText()).not.toBeUndefined();

    await coursesConfiguratorPage.pasteRulesButton.click();
    await expect(coursesConfiguratorPage.ruleGroupElement(1).getLocator).toHaveCount(1);

    await coursesConfiguratorPage.logicalOperatorGroupSelect(0).chooseOption(DataHelper.getRandomEnumValue(schema.LogicalLinkTypeEnum));
    await expect(coursesConfiguratorPage.headerSaveButton.getLocator).toBeEnabled();
  });
});
