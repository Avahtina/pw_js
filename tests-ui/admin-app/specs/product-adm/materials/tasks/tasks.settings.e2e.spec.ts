import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA, P2P_FORMULAS_TYPE } from '../../../../../../utils/data';

import { DataHelper } from '../../../../../../utils/helpers';
import * as Models from '../../../../../../tests-api/model/request';
import { ModuleExecutionType } from '../../../../../../utils/graphql/generated/schema.generated';

const toastMessage = { setting: 'Настройки проверок успешно сохранены', scale: 'Настройки весов успешно сохранены' };

test.describe('Администратор продукта → Материалы → Задания → Настройки', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-118270 Настроить «Р2Р–проверку» при отсутствие чек-листов', async ({ tasksSettingsPage, apiHelper }) => {
    const contentModel = new Models.TaskContentRequest();
    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });

    await tasksSettingsPage.openMaterialsTaskSettings(taskData.id);
    await expect(tasksSettingsPage.reviewSequenceBlock.container.getLocator).toBeVisible();

    await tasksSettingsPage.reviewSequenceBlock.peerToPeerCheckbox.click();
    await expect(tasksSettingsPage.p2pReviewBlock.container.getLocator).toBeVisible();
    await expect(tasksSettingsPage.p2pReviewBlock.errorsBlock.getLocator).toHaveText('Добавьте чек-лист и развиваемые навыки');
  });

  test('#ID-118271 Настроить «Р2Р–проверку» при отсутствие навыков', async ({ tasksSettingsPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();

    await tasksSettingsPage.openMaterialsTaskSettings(taskData.id);
    await expect(tasksSettingsPage.reviewSequenceBlock.container.getLocator).toBeVisible();

    await tasksSettingsPage.reviewSequenceBlock.peerToPeerCheckbox.click();
    await expect(tasksSettingsPage.p2pReviewBlock.container.getLocator).toBeVisible();
    await expect(tasksSettingsPage.p2pReviewBlock.errorsBlock.getLocator).toHaveText('Добавьте чек-лист и развиваемые навыки');
  });

  test('#ID-118273 Настроить задание типа «Индивидуальный проект»', async ({ tasksSettingsPage, apiHelper }) => {
    const settingsModel = new Models.AdditionalAttributesRequest();
    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const softSkillTypesData = await apiHelper.systemAdmin.getSoftSkillTypes();
    const softSkillTypeData = DataHelper.getRandomElement(softSkillTypesData);
    const softSkillModel = new Models.SoftSkillPercentageRequest({ softSkillTypeId: softSkillTypeData.id, percentage: 100 });

    const kindQuestionsData = await apiHelper.systemAdmin.loadDictsForChecklist();
    const mainQuestion = DataHelper.getElementByProperty(kindQuestionsData.kindQuestions, 'isPrimary', true);
    const bonusQuestion = DataHelper.getElementByProperty(kindQuestionsData.kindQuestions, 'isPrimary', false);

    const checkListInfoData = await apiHelper.sc21BaTaskCheck.getLatestChecklistForTask(taskData.id);
    const mainTaskData = DataHelper.getElementByProperty(checkListInfoData.sectionList, 'kindQuestionId', mainQuestion.kindQuestionId);
    const bonusTaskData = DataHelper.getElementByProperty(checkListInfoData.sectionList, 'kindQuestionId', bonusQuestion.kindQuestionId);

    await tasksSettingsPage.openMaterialsTaskSettings(taskData.id);
    await expect(tasksSettingsPage.ciCdBlock.container.getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeVisible();

    await tasksSettingsPage.ciCdBlock.turnOnCheckbox.click();
    await tasksSettingsPage.pointsCalcBlock.pointTaskField.fill(settingsModel.pointTask.toString());
    await tasksSettingsPage.pointsCalcBlock.percentOfCompletedField.fill(settingsModel.percentageOfCompletion.toString());

    await tasksSettingsPage.pointsCalcBlock.addButton.click();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.skillsDropdown(1).chooseOption(softSkillTypeData.name);
    await tasksSettingsPage.pointsCalcBlock.skillsField(1).fill(softSkillModel.percentage.toString());

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeHidden();

    await tasksSettingsPage.reviewSequenceBlock.autoCheckCheckbox.click();
    await tasksSettingsPage.reviewSequenceBlock.peerToPeerCheckbox.click();
    await expect(tasksSettingsPage.p2pReviewBlock.container.getLocator).toBeVisible();

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.p2pReviewBlock.errorsBlock.getLocator).toBeVisible();

    await tasksSettingsPage.p2pReviewBlock.p2pDropdown.chooseOption(P2P_FORMULAS_TYPE[settingsModel.p2pFormula]);
    await tasksSettingsPage.p2pReviewBlock.reviewsCountField.fill(settingsModel.reviewUserCount.toString());
    await tasksSettingsPage.p2pReviewBlock.reviewsDurationField.fill(settingsModel.periodOfVerification.toString());
    await tasksSettingsPage.p2pReviewBlock.reviewCostField.fill(settingsModel.cookiesCount.toString());
    await tasksSettingsPage.p2pReviewBlock.bonusPercentageField.fill(settingsModel.percentageOfBonusP2p.toString());
    await tasksSettingsPage.p2pReviewBlock.firstMistakeCheckSwitch.click();
    await tasksSettingsPage.p2pReviewBlock.campusEmployeeCheckSwitch.click();

    await tasksSettingsPage.p2pReviewBlock.setScaleForPeerCheckButton.click();
    await expect(tasksSettingsPage.p2pReviewBlock.setP2pScaleDrawer.setP2pScaleHeaderBlock.getLocator).toBeVisible();

    await tasksSettingsPage.p2pReviewBlock.setP2pScaleDrawer.table.rowCellInputField(mainTaskData.questionList[0].name).fill('100');
    await tasksSettingsPage.p2pReviewBlock.setP2pScaleDrawer.table.rowCellInputField(bonusTaskData.questionList[0].name).fill('50');
    await tasksSettingsPage.p2pReviewBlock.setP2pScaleDrawer.table.rowCellInputField(bonusTaskData.questionList[1].name).fill('50');

    await tasksSettingsPage.p2pReviewBlock.setP2pScaleDrawer.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.scale).getLocator).toBeVisible();
    await expect(tasksSettingsPage.p2pReviewBlock.errorsBlock.getLocator).toBeHidden();

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeHidden();
  });

  test('#ID-118276 Настроить задание типа «Экзаменационный проект»', async ({ tasksSettingsPage, apiHelper }) => {
    const settingsModel = new Models.AdditionalAttributesRequest();
    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.EXAM });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const softSkillTypesData = await apiHelper.systemAdmin.getSoftSkillTypes();
    const softSkillTypeData = DataHelper.getRandomElement(softSkillTypesData);
    const softSkillModel = new Models.SoftSkillPercentageRequest({ softSkillTypeId: softSkillTypeData.id, percentage: 100 });

    await tasksSettingsPage.openMaterialsTaskSettings(taskData.id);
    await expect(tasksSettingsPage.ciCdBlock.container.getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.pointTaskField.fill(settingsModel.pointTask.toString());
    await tasksSettingsPage.pointsCalcBlock.percentOfCompletedField.fill(settingsModel.percentageOfCompletion.toString());

    await tasksSettingsPage.pointsCalcBlock.addButton.click();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.skillsDropdown(1).chooseOption(softSkillTypeData.name);
    await tasksSettingsPage.pointsCalcBlock.skillsField(1).fill(softSkillModel.percentage.toString());

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeHidden();

    await tasksSettingsPage.reviewSequenceBlock.codeReviewCheckbox.click();
    await expect(tasksSettingsPage.codeReviewBlock.container.getLocator).toBeVisible();
    await expect(tasksSettingsPage.autoReviewBlock.errorsBlock.getLocator).toBeVisible();

    await tasksSettingsPage.codeReviewBlock.maxCodeReviewCountField.fill(settingsModel.maxCodeReviewCount.toString());
    await tasksSettingsPage.codeReviewBlock.reviewsDurationField.fill(settingsModel.codeReviewDuration.toString());
    await tasksSettingsPage.codeReviewBlock.codeReviewCostField.fill(settingsModel.codeReviewCost.toString());
    await tasksSettingsPage.codeReviewBlock.reviewPercentageField.fill(softSkillModel.percentage.toString());
    await expect.soft(tasksSettingsPage.codeReviewBlock.roleDropdown.getLocator).toHaveText('Ревьюер');

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();

    await tasksSettingsPage.autoReviewBlock.bonusPercentageField.fill(settingsModel.percentageOfBonusAuto.toString());
    await tasksSettingsPage.autoReviewBlock.firstMistakeCheckSwitch.click();

    await tasksSettingsPage.autoReviewBlock.setScaleForAutoCheckButton.click();
    await expect(tasksSettingsPage.autoReviewBlock.setAutoScaleDrawer.setAutoScaleHeaderBlock.getLocator).toBeVisible();

    const autotestsData = await apiHelper.systemAdmin.getAutotestWeights(taskData.id);
    const autotestData = autotestsData[0].autotests;

    await tasksSettingsPage.autoReviewBlock.setAutoScaleDrawer.table.rowCellInputField(`1. ${autotestData[0].name}`).fill('25');
    await tasksSettingsPage.autoReviewBlock.setAutoScaleDrawer.table.rowCellInputField(`2. ${autotestData[1].name}`).fill('25');
    await tasksSettingsPage.autoReviewBlock.setAutoScaleDrawer.table.rowCellInputField(`3. ${autotestData[2].name}`).fill('50');

    await tasksSettingsPage.autoReviewBlock.setAutoScaleDrawer.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.scale).getLocator).toBeVisible();
    await expect(tasksSettingsPage.autoReviewBlock.errorsBlock.getLocator).toBeHidden();

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeHidden();
  });
});
