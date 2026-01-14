import { expect, test } from '../../../fixtures/employee.fixtures';
import { ATTEMPT_COUNT_FORMULA, AUTH_DATA, PROJECT_TYPE } from '../../../../../utils/data';

import { DataHelper } from '../../../../../utils/helpers';
import { AttemptsSettingsRequest, ContentTagRequest, ModuleMetaRequest } from '../../../../../tests-api/model/request';
import { ModuleExecutionType } from '../../../../../utils/graphql/generated/schema.generated';

let tagModel: ContentTagRequest;
let attemptSettingModel: AttemptsSettingsRequest;

let stageData: { id: string; name: string };
let subjectsData: { id: string; name: string }[];

const toastMessage = { add: 'Проект успешно создан', publish: 'Экзаменационный проект успешно создан' };

test.describe('Администратор продукта → Материалы → Проекты', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    const stagesData = await apiHelper.systemAdmin.getStages();
    stageData = DataHelper.getRandomElement(stagesData);

    subjectsData = await apiHelper.dictionary.getSubjects();
    tagModel = new ContentTagRequest();
    attemptSettingModel = new AttemptsSettingsRequest();
  });

  test('#ID-111544 Создать проект типа «Индивидуальный проект»', async ({ projectsPage, projectsSetIndividualPage }) => {
    const projectType = PROJECT_TYPE.INDIVIDUAL;
    const countFormula = ATTEMPT_COUNT_FORMULA.LAST;

    const projectModel = new ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsSetIndividualPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsSetIndividualPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsSetIndividualPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsSetIndividualPage.titleField.fill(projectModel.title);
    await projectsSetIndividualPage.descriptionField.fill(projectModel.idea);
    await projectsSetIndividualPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsSetIndividualPage.stageDropdown.chooseOption(stageData.name);
    await projectsSetIndividualPage.durationField.fill(projectModel.duration.toString());

    await projectsSetIndividualPage.attemptCountingFormulaDropdown.chooseOption(countFormula);
    await projectsSetIndividualPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsSetIndividualPage.createProjectButton.click();
    await expect(projectsSetIndividualPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(projectsSetIndividualPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsSetIndividualPage.addTaskWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetIndividualPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetIndividualPage.scopeLevelDropdown.getLocator).toBeVisible();
    await expect.soft(projectsSetIndividualPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsSetIndividualPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsSetIndividualPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsSetIndividualPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsSetIndividualPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsSetIndividualPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsSetIndividualPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);
    await expect.soft(projectsSetIndividualPage.maxAttemptsField.getLocator).toHaveValue(attemptSettingModel.maxModuleAttempts.toString());

    await projectsSetIndividualPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectModel.title);
    await expect(projectsPage.projectCardButton(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(projectModel.title).getLocator).toHaveText(projectModel.title);
    await expect.soft(projectsPage.projectCardTagNameBlock(projectModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(projectModel.title).getLocator).toHaveText(projectType);
    await expect.soft(projectsPage.projectCardDescriptionBlock(projectModel.title).getLocator).toHaveText(projectModel.idea);
    await expect.soft(projectsPage.projectCardDurationBlock(projectModel.title).getLocator).toHaveText(`${projectModel.duration} ч`);
  });

  test('#ID-118206 Создать проект типа «Групповой проект»', async ({ projectsPage, projectsSetGroupPage }) => {
    const projectType = PROJECT_TYPE.GROUP;
    const countFormula = ATTEMPT_COUNT_FORMULA.MAX;

    const projectModel = new ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsSetGroupPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsSetGroupPage.maxAttemptsField.getLocator).toBeEnabled();
    await expect.soft(projectsSetGroupPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsSetGroupPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsSetGroupPage.titleField.fill(projectModel.title);
    await projectsSetGroupPage.descriptionField.fill(projectModel.idea);
    await projectsSetGroupPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsSetGroupPage.stageDropdown.chooseOption(stageData.name);
    await projectsSetGroupPage.durationField.fill(projectModel.duration.toString());

    await projectsSetGroupPage.attemptCountingFormulaDropdown.chooseOption(countFormula);
    await projectsSetGroupPage.limitedAttemptsSwitch.click();
    await expect.soft(projectsSetGroupPage.maxAttemptsField.getLocator).toBeHidden();

    await projectsSetGroupPage.createProjectButton.click();
    await expect(projectsSetGroupPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(projectsSetGroupPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsSetGroupPage.addTaskWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetGroupPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetGroupPage.scopeLevelDropdown.getLocator).toBeVisible();
    await expect.soft(projectsSetGroupPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsSetGroupPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsSetGroupPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsSetGroupPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsSetGroupPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsSetGroupPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsSetGroupPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);

    await projectsSetGroupPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectModel.title);
    await expect(projectsPage.projectCardButton(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(projectModel.title).getLocator).toHaveText(projectModel.title);
    await expect.soft(projectsPage.projectCardTagNameBlock(projectModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(projectModel.title).getLocator).toHaveText(projectType);
    await expect.soft(projectsPage.projectCardDescriptionBlock(projectModel.title).getLocator).toHaveText(projectModel.idea);
    await expect.soft(projectsPage.projectCardDurationBlock(projectModel.title).getLocator).toHaveText(`${projectModel.duration} ч`);
  });

  test('#ID-118207 Создать проект типа «Экзаменационный проект»', async ({ projectsPage, projectsSetExamsPage }) => {
    const projectType = PROJECT_TYPE.EXAM;
    const countFormula = ATTEMPT_COUNT_FORMULA.MAX;

    const projectModel = new ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsSetExamsPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsSetExamsPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsSetExamsPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsSetExamsPage.titleField.fill(projectModel.title);
    await projectsSetExamsPage.descriptionField.fill(projectModel.idea);
    await projectsSetExamsPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsSetExamsPage.stageDropdown.chooseOption(stageData.name);
    await projectsSetExamsPage.durationField.fill(projectModel.duration.toString());

    await projectsSetExamsPage.attemptCountingFormulaDropdown.chooseOption(countFormula);
    await projectsSetExamsPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsSetExamsPage.createProjectButton.click();
    await expect(projectsSetExamsPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();
    await expect(projectsSetExamsPage.base.toastBlock('Экзаменационный проект успешно создан').getLocator).toBeVisible();

    await expect.soft(projectsSetExamsPage.publicationInfoErrorTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetExamsPage.publicationLevelDropdown.getLocator).toBeEnabled();
    await expect.soft(projectsSetExamsPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsSetExamsPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsSetExamsPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsSetExamsPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsSetExamsPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsSetExamsPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsSetExamsPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);
    await expect.soft(projectsSetExamsPage.maxAttemptsField.getLocator).toHaveValue(attemptSettingModel.maxModuleAttempts.toString());

    await projectsSetExamsPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectModel.title);
    await expect(projectsPage.projectCardButton(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(projectModel.title).getLocator).toHaveText(projectModel.title);
    await expect.soft(projectsPage.projectCardTagNameBlock(projectModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardGoalXPBlock(projectModel.title).getLocator).toHaveText('0 XP');
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(projectModel.title).getLocator).toHaveText(projectType);
    await expect.soft(projectsPage.projectCardDescriptionBlock(projectModel.title).getLocator).toHaveText(projectModel.idea);
    await expect.soft(projectsPage.projectCardDurationBlock(projectModel.title).getLocator).toHaveText(`${projectModel.duration} ч`);
  });

  test('#ID-118208 Создать проект типа «Экзаменационный тест»', async ({ projectsPage, projectsSetGenericPage }) => {
    const projectType = PROJECT_TYPE.EXAM_TEST;
    const countFormula = ATTEMPT_COUNT_FORMULA.LAST;

    const projectModel = new ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsSetGenericPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsSetGenericPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsSetGenericPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsSetGenericPage.titleField.fill(projectModel.title);
    await projectsSetGenericPage.descriptionField.fill(projectModel.idea);
    await projectsSetGenericPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsSetGenericPage.stageDropdown.chooseOption(stageData.name);
    await projectsSetGenericPage.durationField.fill(projectModel.duration.toString());

    await projectsSetGenericPage.attemptCountingFormulaDropdown.chooseOption(countFormula);
    await projectsSetGenericPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsSetGenericPage.createProjectButton.click();
    await expect(projectsSetGenericPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();
    await expect(projectsSetGenericPage.base.toastBlock('Экзаменационный тест создан').getLocator).toBeVisible();

    await expect.soft(projectsSetGenericPage.addTaskWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetGenericPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetGenericPage.scopeLevelDropdown.getLocator).toBeVisible();
    await expect.soft(projectsSetGenericPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsSetGenericPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsSetGenericPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsSetGenericPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsSetGenericPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsSetGenericPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsSetGenericPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);
    await expect.soft(projectsSetGenericPage.maxAttemptsField.getLocator).toHaveValue(attemptSettingModel.maxModuleAttempts.toString());

    await projectsSetGenericPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectModel.title);
    await expect(projectsPage.projectCardButton(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(projectModel.title).getLocator).toHaveText(projectModel.title);
    await expect.soft(projectsPage.projectCardTagNameBlock(projectModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardGoalXPBlock(projectModel.title).getLocator).toHaveText('0 XP');
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(projectModel.title).getLocator).toHaveText(projectType);
    await expect.soft(projectsPage.projectCardDescriptionBlock(projectModel.title).getLocator).toHaveText(projectModel.idea);
    await expect.soft(projectsPage.projectCardDurationBlock(projectModel.title).getLocator).toHaveText(`${projectModel.duration} ч`);
  });

  test('#ID-107399 Создать проект типа «Стажировка»', async ({ projectsPage, projectsSetInternshipPage }) => {
    const projectType = PROJECT_TYPE.INTERNSHIP;
    const countFormula = ATTEMPT_COUNT_FORMULA.MAX;

    const projectModel = new ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsSetInternshipPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsSetInternshipPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsSetInternshipPage.subjectDropdown.getLocator).toHaveText(subjectData.name);
    await expect.soft(projectsSetInternshipPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);

    await projectsSetInternshipPage.titleField.fill(projectModel.title);
    await projectsSetInternshipPage.descriptionField.fill(projectModel.idea);
    await projectsSetInternshipPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsSetInternshipPage.stageDropdown.chooseOption(stageData.name);
    await projectsSetInternshipPage.durationField.fill(projectModel.duration.toString());
    await projectsSetInternshipPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsSetInternshipPage.createProjectButton.click();
    await expect(projectsSetInternshipPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(projectsSetInternshipPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsSetInternshipPage.addTaskWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetInternshipPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsSetInternshipPage.scopeLevelDropdown.getLocator).toBeVisible();
    await expect.soft(projectsSetInternshipPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsSetInternshipPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsSetInternshipPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsSetInternshipPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsSetInternshipPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsSetInternshipPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsSetInternshipPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);
    await expect.soft(projectsSetInternshipPage.maxAttemptsField.getLocator).toHaveValue(attemptSettingModel.maxModuleAttempts.toString());

    await projectsSetInternshipPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectModel.title);
    await expect(projectsPage.projectCardButton(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(projectModel.title).getLocator).toHaveText(projectModel.title);
    await expect.soft(projectsPage.projectCardTagNameBlock(projectModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(projectModel.title).getLocator).toHaveText(projectType);
    await expect.soft(projectsPage.projectCardDescriptionBlock(projectModel.title).getLocator).toHaveText(projectModel.idea);
    await expect.soft(projectsPage.projectCardDurationBlock(projectModel.title).getLocator).toHaveText(`${projectModel.duration} д`);
  });

  test.fail(
    '#ID-107341 Добавить задание из банка в проект [https://jira.21-school.ru/browse/PFE-700]',
    async ({ projectsSetIndividualPage, apiHelper }) => {
      const taskData = await apiHelper.createGitLabTask();
      const projectModel = new ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
      const projectData = await apiHelper.createProject([], projectModel);

      await projectsSetIndividualPage.openMaterialsProjectCard(projectData.id);
      await expect(projectsSetIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
      await expect(projectsSetIndividualPage.addTaskWarningTextBlock.getLocator).toBeVisible();

      await projectsSetIndividualPage.addFromBankButton.click();
      await expect(projectsSetIndividualPage.tasksBankDrawer.tasksBankHeaderBlock.getLocator).toBeVisible();

      await projectsSetIndividualPage.tasksBankDrawer.searchTaskFilterFiled.fill(taskData.title);
      await expect(projectsSetIndividualPage.tasksBankDrawer.taskListItemBlock(taskData.title).getLocator).toBeVisible();

      await projectsSetIndividualPage.tasksBankDrawer.taskListItemCheckbox(taskData.title).click();
      await expect(projectsSetIndividualPage.tasksBankDrawer.addButton.getLocator).toBeEnabled();

      await projectsSetIndividualPage.tasksBankDrawer.addButton.click();
      await expect(projectsSetIndividualPage.tasksBankDrawer.tasksBankHeaderBlock.getLocator).toBeHidden();
      await expect(projectsSetIndividualPage.taskTitleTextBlock.getLocator).toHaveText(taskData.title);
      await expect(projectsSetIndividualPage.taskXpTextBlock.getLocator).toHaveText('100 XP');

      await expect.soft(projectsSetIndividualPage.addTaskWarningTextBlock.getLocator).toBeHidden();
      await expect.soft(projectsSetIndividualPage.deleteTaskButton.getLocator).toBeVisible();
      await expect.soft(projectsSetIndividualPage.editTaskButton.getLocator).toBeVisible();
    },
  );
});
