import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA, P2P_FORMULAS_TYPE } from '../../../../../../utils/data';

import * as Models from '../../../../../../tests-api/model/request';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';
import { ModuleExecutionType, TaskAssignmentEnum, TaskCheckEnum } from '../../../../../../utils/graphql/generated/schema.generated';

let settingsModel: Models.AdditionalAttributesRequest;
let softSkillTypeData: { id: string; name: string };

let mainQuestion: { kindQuestionId: string; description: string; isPrimary: boolean };
let bonusQuestion: { kindQuestionId: string; description: string; isPrimary: boolean };

const toastMessage = { setting: 'Настройки проверок успешно сохранены', scale: 'Настройки весов успешно сохранены' };

test.describe('Администратор продукта → Материалы → Задания → Настройки', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    const softSkillTypesData = await apiHelper.systemAdmin.getSoftSkillTypes();
    softSkillTypeData = DataHelper.getRandomElement(softSkillTypesData);
    settingsModel = new Models.AdditionalAttributesRequest();

    const kindQuestionsData = await apiHelper.systemAdmin.loadDictsForChecklist();
    mainQuestion = DataHelper.getElementByProperty(kindQuestionsData.kindQuestions, 'isPrimary', true);
    bonusQuestion = DataHelper.getElementByProperty(kindQuestionsData.kindQuestions, 'isPrimary', false);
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
    const totalPercent = 100;
    const taskPercent1 = totalPercent - GeneratorHelper.rangeNumber(2, 80);
    const taskPercent2 = totalPercent - taskPercent1;

    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData = await apiHelper.createGitLabTask(taskModel);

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
    await tasksSettingsPage.pointsCalcBlock.skillsField(1).fill(totalPercent.toString());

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
    await expect(tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.setP2pScaleHeaderBlock.getLocator).toBeVisible();

    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(mainTaskData.questionList[0].name).fill(totalPercent.toString());
    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(bonusTaskData.questionList[0].name).fill(taskPercent1.toString());
    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(bonusTaskData.questionList[1].name).fill(taskPercent2.toString());

    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.scale).getLocator).toBeVisible();
    await expect(tasksSettingsPage.p2pReviewBlock.errorsBlock.getLocator).toBeHidden();

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeHidden();
  });

  test('#ID-118276 Настроить задание типа «Экзаменационный проект»', async ({ tasksSettingsPage, apiHelper }) => {
    const totalPercent = 100;
    const taskPercent1 = GeneratorHelper.rangeNumber(3, totalPercent - 4);
    const taskPercent2 = GeneratorHelper.rangeNumber(2, totalPercent - taskPercent1 - 2);
    const taskPercent3 = totalPercent - taskPercent1 - taskPercent2;

    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.EXAM });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const autotestsData = await apiHelper.systemAdmin.getAutotestWeights(taskData.id);
    const autotestData = autotestsData[0].autotests;

    await tasksSettingsPage.openMaterialsTaskSettings(taskData.id);
    await expect(tasksSettingsPage.ciCdBlock.container.getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.pointTaskField.fill(settingsModel.pointTask.toString());
    await tasksSettingsPage.pointsCalcBlock.percentOfCompletedField.fill(settingsModel.percentageOfCompletion.toString());

    await tasksSettingsPage.pointsCalcBlock.addButton.click();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.skillsDropdown(1).chooseOption(softSkillTypeData.name);
    await tasksSettingsPage.pointsCalcBlock.skillsField(1).fill(totalPercent.toString());

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeHidden();

    await tasksSettingsPage.reviewSequenceBlock.codeReviewCheckbox.click();
    await expect(tasksSettingsPage.codeReviewBlock.container.getLocator).toBeVisible();
    await expect(tasksSettingsPage.autoReviewBlock.errorsBlock.getLocator).toBeVisible();

    await tasksSettingsPage.codeReviewBlock.maxCodeReviewCountField.fill(settingsModel.maxCodeReviewCount.toString());
    await tasksSettingsPage.codeReviewBlock.reviewsDurationField.fill(settingsModel.codeReviewDuration.toString());
    await tasksSettingsPage.codeReviewBlock.codeReviewCostField.fill(settingsModel.codeReviewCost.toString());
    await tasksSettingsPage.codeReviewBlock.reviewPercentageField.fill(totalPercent.toString());
    await expect.soft(tasksSettingsPage.codeReviewBlock.roleDropdown.getLocator).toHaveText('Ревьюер');

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();

    await tasksSettingsPage.autoReviewBlock.bonusPercentageField.fill(settingsModel.percentageOfBonusAuto.toString());
    await tasksSettingsPage.autoReviewBlock.firstMistakeCheckSwitch.click();

    await tasksSettingsPage.autoReviewBlock.setScaleForAutoCheckButton.click();
    await expect(tasksSettingsPage.autoReviewBlock.autoScaleDrawer.setAutoScaleHeaderBlock.getLocator).toBeVisible();

    await tasksSettingsPage.autoReviewBlock.autoScaleDrawer.table.rowCellInputField(`1. ${autotestData[0].name}`).fill(taskPercent1.toString());
    await tasksSettingsPage.autoReviewBlock.autoScaleDrawer.table.rowCellInputField(`2. ${autotestData[1].name}`).fill(taskPercent2.toString());
    await tasksSettingsPage.autoReviewBlock.autoScaleDrawer.table.rowCellInputField(`3. ${autotestData[2].name}`).fill(taskPercent3.toString());

    await tasksSettingsPage.autoReviewBlock.autoScaleDrawer.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.scale).getLocator).toBeVisible();
    await expect(tasksSettingsPage.autoReviewBlock.errorsBlock.getLocator).toBeHidden();

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeHidden();
  });

  test('#ID-118277 Настроить задание типа «Групповой проект»', async ({ tasksSettingsPage, apiHelper }) => {
    const totalPercent = 100;
    const taskPercent1 = totalPercent - GeneratorHelper.rangeNumber(2, 80);
    const taskPercent2 = totalPercent - taskPercent1;

    const teamSettingModel = new Models.TaskTeamSettingRequest();
    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.GROUP,
      assignmentType: TaskAssignmentEnum.GROUP,
      teamSettingTask: teamSettingModel,
    });
    const taskData = await apiHelper.createGitLabTask(taskModel);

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
    await tasksSettingsPage.pointsCalcBlock.skillsField(1).fill(totalPercent.toString());

    await expect(tasksSettingsPage.groupProjectsSkillsBlock.roleDropdown.getLocator).toHaveText('Лидер');
    await expect(tasksSettingsPage.groupProjectsSkillsBlock.errorBlock.getLocator).toBeVisible();

    await tasksSettingsPage.groupProjectsSkillsBlock.leadPercentageField.fill(taskPercent1.toString());
    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();

    await expect(tasksSettingsPage.groupProjectsSkillsBlock.errorBlock.getLocator).toBeHidden();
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
    await expect(tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.setP2pScaleHeaderBlock.getLocator).toBeVisible();

    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(mainTaskData.questionList[0].name).fill(totalPercent.toString());
    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(bonusTaskData.questionList[0].name).fill(taskPercent1.toString());
    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(bonusTaskData.questionList[1].name).fill(taskPercent2.toString());

    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.scale).getLocator).toBeVisible();
    await expect(tasksSettingsPage.p2pReviewBlock.errorsBlock.getLocator).toBeHidden();

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeHidden();
  });

  test('#ID-118278 Настроить задание типа «Стажировка»', async ({ tasksSettingsPage, apiHelper }) => {
    const totalPercent = 100;
    const taskPercent1 = totalPercent - GeneratorHelper.rangeNumber(2, 80);
    const taskPercent2 = totalPercent - taskPercent1;

    const skillPercent1 = GeneratorHelper.rangeNumber(3, totalPercent - 4);
    const skillPercent2 = GeneratorHelper.rangeNumber(2, totalPercent - skillPercent1 - 2);
    const skillPercent3 = totalPercent - skillPercent1 - skillPercent2;

    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.INTERNSHIP,
      assignmentType: TaskAssignmentEnum.INTERNSHIP,
      checkType: TaskCheckEnum.STUDENT_BY_STUDENT,
    });
    const taskData = await apiHelper.createGitLabTask(taskModel);
    await apiHelper.school21.saveTaskAdditionalAttributesDefaultValues(taskData.id);

    const checkListInfoData = await apiHelper.sc21BaTaskCheck.getLatestChecklistForTask(taskData.id);
    const mainTaskData = DataHelper.getElementByProperty(checkListInfoData.sectionList, 'kindQuestionId', mainQuestion.kindQuestionId);
    const bonusTaskData = DataHelper.getElementByProperty(checkListInfoData.sectionList, 'kindQuestionId', bonusQuestion.kindQuestionId);

    await tasksSettingsPage.openMaterialsTaskSettings(taskData.id);
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeVisible();

    await expect(tasksSettingsPage.p2pReviewBlock.errorsBlock.getLocator).toBeVisible();
    await expect(tasksSettingsPage.reviewSequenceBlock.errorBlock.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.pointTaskField.fill(settingsModel.pointTask.toString());
    await tasksSettingsPage.pointsCalcBlock.percentOfCompletedField.fill(settingsModel.percentageOfCompletion.toString());

    await tasksSettingsPage.pointsCalcBlock.addButton.click();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.skillsDropdown(1).chooseOption(softSkillTypeData.name);
    await tasksSettingsPage.pointsCalcBlock.skillsField(1).fill(totalPercent.toString());
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeHidden();

    await tasksSettingsPage.reviewSequenceBlock.mentorFeedback1Field.fill(skillPercent1.toString());
    await tasksSettingsPage.reviewSequenceBlock.mentorFeedback2Field.fill(skillPercent2.toString());
    await tasksSettingsPage.reviewSequenceBlock.studentByStudentField.fill(skillPercent3.toString());

    await expect(tasksSettingsPage.reviewSequenceBlock.reviewsSequenceDropdown.getLocator).toHaveText('Средневзвешенная');
    await expect(tasksSettingsPage.reviewSequenceBlock.errorBlock.getLocator).toBeHidden();

    await tasksSettingsPage.mentorFeedbackBlock.firstFeedbackField.fill(settingsModel.percentageOfCompletionMentorCheck[0].percentage.toString());
    await tasksSettingsPage.mentorFeedbackBlock.secondFeedbackField.fill(settingsModel.percentageOfCompletionMentorCheck[1].percentage.toString());

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();

    await tasksSettingsPage.p2pReviewBlock.p2pDropdown.chooseOption(P2P_FORMULAS_TYPE[settingsModel.p2pFormula]);
    await tasksSettingsPage.p2pReviewBlock.reviewsCountField.fill(settingsModel.reviewUserCount.toString());
    await tasksSettingsPage.p2pReviewBlock.reviewsDurationField.fill(settingsModel.periodOfVerification.toString());
    await tasksSettingsPage.p2pReviewBlock.reviewCostField.fill(settingsModel.cookiesCount.toString());
    await tasksSettingsPage.p2pReviewBlock.bonusPercentageField.fill(settingsModel.percentageOfBonusP2p.toString());
    await tasksSettingsPage.p2pReviewBlock.firstMistakeCheckSwitch.click();

    await tasksSettingsPage.p2pReviewBlock.setScaleForPeerCheckButton.click();
    await expect(tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.setP2pScaleHeaderBlock.getLocator).toBeVisible();

    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(mainTaskData.questionList[0].name).fill(totalPercent.toString());
    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(bonusTaskData.questionList[0].name).fill(taskPercent1.toString());
    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.table.rowCellInputField(bonusTaskData.questionList[1].name).fill(taskPercent2.toString());

    await tasksSettingsPage.p2pReviewBlock.p2pScaleDrawer.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.scale).getLocator).toBeVisible();
    await expect(tasksSettingsPage.p2pReviewBlock.errorsBlock.getLocator).toBeHidden();

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeHidden();
  });

  test('#ID-118275 Настроить задание типа «Экзаменационный тест»', async ({ tasksSettingsPage, apiHelper }) => {
    const totalPercent = 100;
    const taskPercent1 = GeneratorHelper.rangeNumber(3, totalPercent - 4);
    const taskPercent2 = GeneratorHelper.rangeNumber(2, totalPercent - taskPercent1 - 2);
    const taskPercent3 = totalPercent - taskPercent1 - taskPercent2;

    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.EXAM_TEST });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const autotestsData = await apiHelper.systemAdmin.getAutotestWeights(taskData.id);
    const autotestData = autotestsData[0].autotests;

    await tasksSettingsPage.openMaterialsTaskSettings(taskData.id);
    await expect(tasksSettingsPage.ciCdBlock.container.getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.pointTaskField.fill(settingsModel.pointTask.toString());
    await tasksSettingsPage.pointsCalcBlock.percentOfCompletedField.fill(settingsModel.percentageOfCompletion.toString());

    await tasksSettingsPage.pointsCalcBlock.addButton.click();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeVisible();

    await tasksSettingsPage.pointsCalcBlock.skillsDropdown(1).chooseOption(softSkillTypeData.name);
    await tasksSettingsPage.pointsCalcBlock.skillsField(1).fill(totalPercent.toString());

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.pointsCalcBlock.errorBlock.getLocator).toBeHidden();

    await tasksSettingsPage.autoReviewBlock.bonusPercentageField.fill(settingsModel.percentageOfBonusAuto.toString());
    await tasksSettingsPage.autoReviewBlock.firstMistakeCheckSwitch.click();

    await tasksSettingsPage.autoReviewBlock.setScaleForAutoCheckButton.click();
    await expect(tasksSettingsPage.autoReviewBlock.autoScaleDrawer.setAutoScaleHeaderBlock.getLocator).toBeVisible();

    await tasksSettingsPage.autoReviewBlock.autoScaleDrawer.table.rowCellInputField(`1. ${autotestData[0].name}`).fill(taskPercent1.toString());
    await tasksSettingsPage.autoReviewBlock.autoScaleDrawer.table.rowCellInputField(`2. ${autotestData[1].name}`).fill(taskPercent2.toString());
    await tasksSettingsPage.autoReviewBlock.autoScaleDrawer.table.rowCellInputField(`3. ${autotestData[2].name}`).fill(taskPercent3.toString());

    await tasksSettingsPage.autoReviewBlock.autoScaleDrawer.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.scale).getLocator).toBeVisible();
    await expect(tasksSettingsPage.autoReviewBlock.errorsBlock.getLocator).toBeHidden();

    await tasksSettingsPage.base.saveButton.click();
    await expect(tasksSettingsPage.base.toastBlock(toastMessage.setting).getLocator).toBeVisible();
    await expect(tasksSettingsPage.settingsTabVerifyErrorButton.getLocator).toBeHidden();
  });
});
