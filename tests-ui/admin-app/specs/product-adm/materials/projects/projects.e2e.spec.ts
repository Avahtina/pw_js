import { expect, test } from '../../../../fixtures/employee.fixtures';
import { ATTEMPT_COUNT_FORMULA, AUTH_DATA, PROJECT_TYPE, SCOPE_LEVEL_TYPE, TASK_SOLUTION_TYPE } from '../../../../../../utils/data';

import * as Model from '../../../../../../tests-api/model/request';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';
import { ModuleExecutionType, ScopeEnum, TaggedEntityTypeEnum } from '../../../../../../utils/graphql/generated/schema.generated';

let tagModel: Model.ContentTagRequest;
let attemptSettingModel: Model.AttemptsSettingsRequest;

let stageData: { id: string; name: string };
let subjectsData: { id: string; name: string }[];

const toastMessage = {
  project: { add: 'Проект успешно создан', edit: 'Настройки проекта успешно сохранены' },
  exam: { add: 'Экзаменационный проект успешно создан', edit: 'Экзамен сохранен' },
};

test.describe('Администратор продукта → Материалы → Проекты', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    const stagesData = await apiHelper.systemAdmin.getStages();
    stageData = DataHelper.getRandomElement(stagesData);

    subjectsData = await apiHelper.dictionary.getSubjects();
    tagModel = new Model.ContentTagRequest();
    attemptSettingModel = new Model.AttemptsSettingsRequest();
  });

  test('#ID-111544 Создать проект типа «Индивидуальный проект»', async ({ projectsPage, projectsModulesIndividualPage }) => {
    const projectType = PROJECT_TYPE.INDIVIDUAL;
    const countFormula = ATTEMPT_COUNT_FORMULA.LAST;

    const projectModel = new Model.ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsModulesIndividualPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsModulesIndividualPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsModulesIndividualPage.titleField.fill(projectModel.title);
    await projectsModulesIndividualPage.descriptionField.fill(projectModel.idea);
    await projectsModulesIndividualPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsModulesIndividualPage.stageDropdown.chooseOption(stageData.name);
    await projectsModulesIndividualPage.durationField.fill(projectModel.duration.toString());

    await projectsModulesIndividualPage.attemptCountingFormulaDropdown.chooseOption(countFormula);
    await projectsModulesIndividualPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsModulesIndividualPage.createProjectButton.click();
    await expect(projectsModulesIndividualPage.base.toastBlock(toastMessage.project.add).getLocator).toBeVisible();
    await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsModulesIndividualPage.addTaskWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesIndividualPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesIndividualPage.scopeLevelDropdown.getLocator).toBeVisible();
    await expect.soft(projectsModulesIndividualPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsModulesIndividualPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsModulesIndividualPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsModulesIndividualPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsModulesIndividualPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsModulesIndividualPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsModulesIndividualPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);
    await expect.soft(projectsModulesIndividualPage.maxAttemptsField.getLocator).toHaveValue(attemptSettingModel.maxModuleAttempts.toString());

    await projectsModulesIndividualPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectModel.title);
    await expect(projectsPage.projectCardButton(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(projectModel.title).getLocator).toHaveText(projectModel.title);
    await expect.soft(projectsPage.projectCardTagNameBlock(projectModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(projectModel.title).getLocator).toHaveText(projectType);
    await expect.soft(projectsPage.projectCardDescriptionBlock(projectModel.title).getLocator).toHaveText(projectModel.idea);
    await expect.soft(projectsPage.projectCardDurationBlock(projectModel.title).getLocator).toHaveText(`${projectModel.duration} ч`);
  });

  test('#ID-118206 Создать проект типа «Групповой проект»', async ({ projectsPage, projectsModulesGroupPage }) => {
    const projectType = PROJECT_TYPE.GROUP;
    const countFormula = ATTEMPT_COUNT_FORMULA.MAX;

    const projectModel = new Model.ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsModulesGroupPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsModulesGroupPage.maxAttemptsField.getLocator).toBeEnabled();
    await expect.soft(projectsModulesGroupPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsModulesGroupPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsModulesGroupPage.titleField.fill(projectModel.title);
    await projectsModulesGroupPage.descriptionField.fill(projectModel.idea);
    await projectsModulesGroupPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsModulesGroupPage.stageDropdown.chooseOption(stageData.name);
    await projectsModulesGroupPage.durationField.fill(projectModel.duration.toString());

    await projectsModulesGroupPage.attemptCountingFormulaDropdown.chooseOption(countFormula);
    await projectsModulesGroupPage.limitedAttemptsSwitch.click();
    await expect.soft(projectsModulesGroupPage.maxAttemptsField.getLocator).toBeHidden();

    await projectsModulesGroupPage.createProjectButton.click();
    await expect(projectsModulesGroupPage.base.toastBlock(toastMessage.project.add).getLocator).toBeVisible();
    await expect(projectsModulesGroupPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsModulesGroupPage.addTaskWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesGroupPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesGroupPage.scopeLevelDropdown.getLocator).toBeVisible();
    await expect.soft(projectsModulesGroupPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsModulesGroupPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsModulesGroupPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsModulesGroupPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsModulesGroupPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsModulesGroupPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsModulesGroupPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);

    await projectsModulesGroupPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectModel.title);
    await expect(projectsPage.projectCardButton(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(projectModel.title).getLocator).toHaveText(projectModel.title);
    await expect.soft(projectsPage.projectCardTagNameBlock(projectModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(projectModel.title).getLocator).toHaveText(projectType);
    await expect.soft(projectsPage.projectCardDescriptionBlock(projectModel.title).getLocator).toHaveText(projectModel.idea);
    await expect.soft(projectsPage.projectCardDurationBlock(projectModel.title).getLocator).toHaveText(`${projectModel.duration} ч`);
  });

  test('#ID-118207 Создать проект типа «Экзаменационный проект»', async ({ projectsPage, projectsExamsPage }) => {
    const projectType = PROJECT_TYPE.EXAM;
    const countFormula = ATTEMPT_COUNT_FORMULA.MAX;

    const projectModel = new Model.ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsExamsPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsExamsPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsExamsPage.titleField.fill(projectModel.title);
    await projectsExamsPage.descriptionField.fill(projectModel.idea);
    await projectsExamsPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsExamsPage.stageDropdown.chooseOption(stageData.name);
    await projectsExamsPage.durationField.fill(projectModel.duration.toString());

    await projectsExamsPage.attemptCountingFormulaDropdown.chooseOption(countFormula);
    await projectsExamsPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsExamsPage.createProjectButton.click();
    await expect(projectsExamsPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();
    await expect(projectsExamsPage.base.toastBlock(toastMessage.exam.add).getLocator).toBeVisible();

    await expect.soft(projectsExamsPage.publicationInfoErrorTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsExamsPage.publicationLevelDropdown.getLocator).toBeEnabled();
    await expect.soft(projectsExamsPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsExamsPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsExamsPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsExamsPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsExamsPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsExamsPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsExamsPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);
    await expect.soft(projectsExamsPage.maxAttemptsField.getLocator).toHaveValue(attemptSettingModel.maxModuleAttempts.toString());

    await projectsExamsPage.breadcrumbProjectsButton.click();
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

  test('#ID-118208 Создать проект типа «Экзаменационный тест»', async ({ projectsPage, projectsModulesGenericPage }) => {
    const projectType = PROJECT_TYPE.EXAM_TEST;
    const countFormula = ATTEMPT_COUNT_FORMULA.LAST;

    const projectModel = new Model.ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsModulesGenericPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsModulesGenericPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsModulesGenericPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsModulesGenericPage.titleField.fill(projectModel.title);
    await projectsModulesGenericPage.descriptionField.fill(projectModel.idea);
    await projectsModulesGenericPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsModulesGenericPage.stageDropdown.chooseOption(stageData.name);
    await projectsModulesGenericPage.durationField.fill(projectModel.duration.toString());

    await projectsModulesGenericPage.attemptCountingFormulaDropdown.chooseOption(countFormula);
    await projectsModulesGenericPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsModulesGenericPage.createProjectButton.click();
    await expect(projectsModulesGenericPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();
    await expect(projectsModulesGenericPage.base.toastBlock('Экзаменационный тест создан').getLocator).toBeVisible();

    await expect.soft(projectsModulesGenericPage.addTaskWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesGenericPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesGenericPage.scopeLevelDropdown.getLocator).toBeVisible();
    await expect.soft(projectsModulesGenericPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsModulesGenericPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsModulesGenericPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsModulesGenericPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsModulesGenericPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsModulesGenericPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsModulesGenericPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);
    await expect.soft(projectsModulesGenericPage.maxAttemptsField.getLocator).toHaveValue(attemptSettingModel.maxModuleAttempts.toString());

    await projectsModulesGenericPage.breadcrumbProjectsButton.click();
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

  test('#ID-107399 Создать проект типа «Стажировка»', async ({ projectsPage, projectsModulesInternshipPage }) => {
    const projectType = PROJECT_TYPE.INTERNSHIP;
    const countFormula = ATTEMPT_COUNT_FORMULA.MAX;

    const projectModel = new Model.ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(projectType);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsModulesInternshipPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await expect.soft(projectsModulesInternshipPage.createProjectButton.getLocator).toBeDisabled();
    await expect.soft(projectsModulesInternshipPage.subjectDropdown.getLocator).toHaveText(subjectData.name);
    await expect.soft(projectsModulesInternshipPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);

    await projectsModulesInternshipPage.titleField.fill(projectModel.title);
    await projectsModulesInternshipPage.descriptionField.fill(projectModel.idea);
    await projectsModulesInternshipPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsModulesInternshipPage.stageDropdown.chooseOption(stageData.name);
    await projectsModulesInternshipPage.durationField.fill(projectModel.duration.toString());
    await projectsModulesInternshipPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsModulesInternshipPage.createProjectButton.click();
    await expect(projectsModulesInternshipPage.base.toastBlock(toastMessage.project.add).getLocator).toBeVisible();
    await expect(projectsModulesInternshipPage.base.pageHeaderBlock(projectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsModulesInternshipPage.addTaskWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesInternshipPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesInternshipPage.scopeLevelDropdown.getLocator).toBeVisible();
    await expect.soft(projectsModulesInternshipPage.base.saveButton.getLocator).toBeDisabled();

    await expect.soft(projectsModulesInternshipPage.titleField.getLocator).toHaveValue(projectModel.title);
    await expect.soft(projectsModulesInternshipPage.descriptionField.getLocator).toHaveValue(projectModel.idea);
    await expect.soft(projectsModulesInternshipPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsModulesInternshipPage.stageDropdown.getLocator).toHaveText(stageData.name);
    await expect.soft(projectsModulesInternshipPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());
    await expect.soft(projectsModulesInternshipPage.attemptCountingFormulaDropdown.getLocator).toHaveText(countFormula);
    await expect.soft(projectsModulesInternshipPage.maxAttemptsField.getLocator).toHaveValue(attemptSettingModel.maxModuleAttempts.toString());

    await projectsModulesInternshipPage.breadcrumbProjectsButton.click();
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
    async ({ projectsModulesIndividualPage, apiHelper }) => {
      const taskData = await apiHelper.createGitLabTask();
      const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
      const projectData = await apiHelper.createProject([], projectModel);

      await projectsModulesIndividualPage.openMaterialsProjectCard(projectData.id);
      await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
      await expect(projectsModulesIndividualPage.addTaskWarningTextBlock.getLocator).toBeVisible();

      await projectsModulesIndividualPage.addFromBankButton.click();
      await expect(projectsModulesIndividualPage.tasksBankDrawer.tasksBankHeaderBlock.getLocator).toBeVisible();

      await projectsModulesIndividualPage.tasksBankDrawer.searchTaskFilterFiled.fill(taskData.title);
      await expect(projectsModulesIndividualPage.tasksBankDrawer.taskListItemBlock(taskData.title).getLocator).toBeVisible();

      await projectsModulesIndividualPage.tasksBankDrawer.taskListItemCheckbox(taskData.title).click();
      await expect(projectsModulesIndividualPage.tasksBankDrawer.addButton.getLocator).toBeEnabled();

      await projectsModulesIndividualPage.tasksBankDrawer.addButton.click();
      await expect(projectsModulesIndividualPage.tasksBankDrawer.tasksBankHeaderBlock.getLocator).toBeHidden();
      await expect(projectsModulesIndividualPage.taskTitleTextBlock.getLocator).toHaveText(taskData.title);

      await expect.soft(projectsModulesIndividualPage.taskXpTextBlock.getLocator).toHaveText('100 XP');
      await expect.soft(projectsModulesIndividualPage.addTaskWarningTextBlock.getLocator).toBeHidden();
      await expect.soft(projectsModulesIndividualPage.deleteTaskButton.getLocator).toBeVisible();
      await expect.soft(projectsModulesIndividualPage.editTaskButton.getLocator).toBeVisible();
    },
  );

  test('#ID-110126 Добавить новое задание в проект', async ({ projectsModulesIndividualPage, tasksSetPage, apiHelper }) => {
    const taskName = GeneratorHelper.productName();
    const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
    const projectData = await apiHelper.createProject([], projectModel);

    await projectsModulesIndividualPage.openMaterialsProjectCard(projectData.id);
    await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
    await expect(projectsModulesIndividualPage.addTaskWarningTextBlock.getLocator).toBeVisible();

    await projectsModulesIndividualPage.createNewTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.INDIVIDUAL);

    await tasksSetPage.titleField.fill(taskName);
    await tasksSetPage.taskSolutionTypeDropdown.chooseOption(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.createTaskButton.click();
    await expect(tasksSetPage.base.pageHeaderBlock(taskName).getLocator).toBeVisible();

    await tasksSetPage.base.backButton.click();
    await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
    await expect(projectsModulesIndividualPage.taskTitleTextBlock.getLocator).toHaveText(taskName);

    await expect.soft(projectsModulesIndividualPage.taskXpTextBlock.getLocator).toHaveText('100 XP');
    await expect.soft(projectsModulesIndividualPage.addTaskWarningTextBlock.getLocator).toBeHidden();
    await expect.soft(projectsModulesIndividualPage.deleteTaskButton.getLocator).toBeVisible();
    await expect.soft(projectsModulesIndividualPage.editTaskButton.getLocator).toBeVisible();
  });

  test('#ID-118214 Отредактировать проект', async ({ projectsPage, projectsModulesIndividualPage, apiHelper }) => {
    const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
    const projectData = await apiHelper.createProject([], projectModel);

    const newProjectModel = new Model.ModuleMetaRequest();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectData.title);
    await expect(projectsPage.projectCardButton(projectData.title).getLocator).toBeVisible();

    await projectsPage.projectCardButton(projectData.title).click();
    await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(projectsModulesIndividualPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsModulesIndividualPage.titleField.fill(newProjectModel.title);
    await projectsModulesIndividualPage.descriptionField.fill(newProjectModel.idea);
    await projectsModulesIndividualPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsModulesIndividualPage.stageDropdown.chooseOption(stageData.name);
    await projectsModulesIndividualPage.durationField.fill(newProjectModel.duration.toString());

    await projectsModulesIndividualPage.attemptCountingFormulaDropdown.chooseOption(ATTEMPT_COUNT_FORMULA.LAST);
    await projectsModulesIndividualPage.limitedAttemptsSwitch.click();
    await projectsModulesIndividualPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsModulesIndividualPage.base.saveButton.click();
    await expect(projectsModulesIndividualPage.base.toastBlock(toastMessage.project.edit).getLocator).toBeVisible();
    await expect(projectsModulesIndividualPage.base.pageHeaderBlock(newProjectModel.title).getLocator).toBeVisible();

    await projectsModulesIndividualPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(newProjectModel.title);
    await expect(projectsPage.projectCardButton(newProjectModel.title).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(newProjectModel.title).getLocator).toHaveText(newProjectModel.title);
    await expect.soft(projectsPage.projectCardTagNameBlock(newProjectModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardDescriptionBlock(newProjectModel.title).getLocator).toHaveText(newProjectModel.idea);
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(newProjectModel.title).getLocator).toHaveText(PROJECT_TYPE.INDIVIDUAL);
    await expect.soft(projectsPage.projectCardDurationBlock(newProjectModel.title).getLocator).toHaveText(`${newProjectModel.duration} ч`);
  });

  test('#ID-118213 Отредактировать экзаменационный проект', async ({ projectsPage, projectsExamsPage, apiHelper }) => {
    const examModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id });
    const examData = await apiHelper.teacher.saveExamModuleSettings(examModel);

    const newExamModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id });
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', examModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(examData.title);
    await expect(projectsPage.projectCardButton(examData.title).getLocator).toBeVisible();

    await projectsPage.projectCardButton(examData.title).click();
    await expect(projectsExamsPage.base.pageHeaderBlock(examData.title).getLocator).toBeVisible();
    await expect.soft(projectsExamsPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await projectsExamsPage.titleField.fill(newExamModel.goalName);
    await projectsExamsPage.descriptionField.fill(newExamModel.idea);
    await projectsExamsPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await projectsExamsPage.stageDropdown.chooseOption(stageData.name);
    await projectsExamsPage.durationField.fill(newExamModel.laboriousness.toString());

    await projectsExamsPage.attemptCountingFormulaDropdown.chooseOption(ATTEMPT_COUNT_FORMULA.LAST);
    await projectsExamsPage.maxAttemptsField.fill(attemptSettingModel.maxModuleAttempts.toString());

    await projectsExamsPage.base.saveButton.click();
    await expect(projectsExamsPage.base.toastBlock(toastMessage.exam.edit).getLocator).toBeVisible();
    await expect(projectsExamsPage.base.pageHeaderBlock(newExamModel.goalName).getLocator).toBeVisible();

    await projectsExamsPage.breadcrumbProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(newExamModel.goalName);
    await expect(projectsPage.projectCardButton(newExamModel.goalName).getLocator).toBeVisible();

    await expect.soft(projectsPage.projectCardTitleBlock(newExamModel.goalName).getLocator).toHaveText(newExamModel.goalName);
    await expect.soft(projectsPage.projectCardTagNameBlock(newExamModel.goalName).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(projectsPage.projectCardGoalXPBlock(newExamModel.goalName).getLocator).toHaveText('0 XP');
    await expect.soft(projectsPage.projectCardExecutionTypeBlock(newExamModel.goalName).getLocator).toHaveText(PROJECT_TYPE.EXAM);
    await expect.soft(projectsPage.projectCardDescriptionBlock(newExamModel.goalName).getLocator).toHaveText(newExamModel.idea);
    await expect.soft(projectsPage.projectCardDurationBlock(newExamModel.goalName).getLocator).toHaveText(`${newExamModel.laboriousness} ч`);
  });

  test('#ID-118212 Изменить уровень публикации проекта', async ({ projectsModulesIndividualPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();

    const projectModel = new Model.ModuleMetaRequest({
      executionType: ModuleExecutionType.INDIVIDUAL,
      scope: { code: ScopeEnum.PRIVATE, schools: [] },
    });
    const projectData = await apiHelper.createProject([taskData.id], projectModel);

    await projectsModulesIndividualPage.openMaterialsProjectCard(projectData.id);
    await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();

    await expect.soft(projectsModulesIndividualPage.scopeWarningTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsModulesIndividualPage.base.saveButton.getLocator).toBeDisabled();

    await projectsModulesIndividualPage.scopeLevelDropdown.chooseOption(SCOPE_LEVEL_TYPE.GLOBAL);
    await expect(projectsModulesIndividualPage.scopeWarningTextBlock.getLocator).toBeHidden();

    await projectsModulesIndividualPage.base.saveButton.click();
    await expect(projectsModulesIndividualPage.base.toastBlock(toastMessage.project.edit).getLocator).toBeVisible();

    await projectsModulesIndividualPage.scopeLevelDropdown.chooseOption(SCOPE_LEVEL_TYPE.PRIVATE);
    await expect(projectsModulesIndividualPage.scopeWarningTextBlock.getLocator).toBeVisible();

    await projectsModulesIndividualPage.base.saveButton.click();
    await expect(projectsModulesIndividualPage.base.toastBlock(toastMessage.project.edit).getLocator).toBeVisible();
  });

  test('#ID-118211 Изменить уровень публикации экзаменационного проекта', async ({ projectsExamsPage, apiHelper }) => {
    const examModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id, scope: ScopeEnum.PRIVATE });
    const examData = await apiHelper.teacher.saveExamModuleSettings(examModel);

    await projectsExamsPage.openMaterialsProjectCard(examData.id);
    await expect(projectsExamsPage.base.pageHeaderBlock(examData.title).getLocator).toBeVisible();

    await expect.soft(projectsExamsPage.publicationInfoErrorTextBlock.getLocator).toBeVisible();
    await expect.soft(projectsExamsPage.base.saveButton.getLocator).toBeDisabled();

    await projectsExamsPage.publicationLevelDropdown.chooseOption(SCOPE_LEVEL_TYPE.GLOBAL);
    await expect(projectsExamsPage.publicationInfoErrorTextBlock.getLocator).toBeHidden();

    await projectsExamsPage.base.saveButton.click();
    await expect(projectsExamsPage.base.toastBlock(toastMessage.exam.edit).getLocator).toBeVisible();

    await projectsExamsPage.publicationLevelDropdown.chooseOption(SCOPE_LEVEL_TYPE.PRIVATE);
    await expect(projectsExamsPage.publicationInfoErrorTextBlock.getLocator).toBeVisible();

    await projectsExamsPage.base.saveButton.click();
    await expect(projectsExamsPage.base.toastBlock(toastMessage.exam.edit).getLocator).toBeVisible();
  });

  test('#ID-109326 Отфильтровать записи', async ({ projectsPage, apiHelper }) => {
    const softSkillsData = await apiHelper.systemAdmin.getSoftSkillTypes();
    const softSkillData = DataHelper.getRandomElement(softSkillsData);

    const taskModel = new Model.TaskMetaRequest({ softSkillTypes: [{ id: softSkillData.id, power: 100 }] });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
    const projectData = await apiHelper.createProject([taskData.id], projectModel);

    const examModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id });
    const examData = await apiHelper.teacher.saveExamModuleSettings(examModel);
    await apiHelper.workshop.setContentTags(examData.id, [tagModel], TaggedEntityTypeEnum.MODULE);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(examData.title);
    await expect(projectsPage.projectCardButton(examData.title).getLocator).toBeVisible();
    await expect(projectsPage.projectCardButton(projectData.title).getLocator).toBeHidden();

    await projectsPage.base.filterAdditionalButton.click();
    await expect(projectsPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await projectsPage.typeFilterDropdown.chooseOption('Экзамен');
    await expect(projectsPage.projectCardButton(examData.title).getLocator).toBeVisible();

    await projectsPage.isTaskFilterDropdown.chooseOption('Без заданий');
    await expect(projectsPage.projectCardButton(examData.title).getLocator).toBeVisible();

    await projectsPage.tagsFilterDropdown.findAndChooseOption(tagModel.tagName);
    await expect(projectsPage.projectCardButton(examData.title).getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(projectData.title);
    await expect(projectsPage.base.emptyResultBlock.getLocator).toBeVisible();
    await expect(projectsPage.base.filterActiveIconBlock.getLocator).toBeVisible();

    await projectsPage.base.filterResetButton.click();
    await expect(projectsPage.base.filterActiveIconBlock.getLocator).toBeHidden();
    await expect(projectsPage.projectCardButton(projectData.title).getLocator).toBeVisible();

    await projectsPage.typeFilterDropdown.chooseOption('Индивидуальный');
    await expect(projectsPage.projectCardButton(projectData.title).getLocator).toBeVisible();

    await projectsPage.isTaskFilterDropdown.chooseOption('C заданиями');
    await expect(projectsPage.projectCardButton(projectData.title).getLocator).toBeVisible();

    await projectsPage.skillsFilterDropdown.chooseOption(softSkillData.name);
    await expect(projectsPage.projectCardButton(projectData.title).getLocator).toBeVisible();
  });

  test('#ID-118210 Отсортировать записи', async ({ projectsPage, apiHelper }) => {
    const generalPrefix = `test ${GeneratorHelper.numberStr(4)}`;

    const projectName1 = `${generalPrefix} ${GeneratorHelper.productName()}`;
    const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL, title: projectName1 });
    await apiHelper.createProject([], projectModel);

    const projectName2 = `${generalPrefix} ${GeneratorHelper.productName()}`;
    const examModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id, goalName: projectName2 });
    await apiHelper.teacher.saveExamModuleSettings(examModel);

    const createdAtSortedTitles = [projectName2, projectName1];
    const alphabeticallySortedTitles = createdAtSortedTitles.sort((a, b) => a.localeCompare(b));

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.base.filterSearchBarField.fill(generalPrefix);
    await expect(projectsPage.projectCardButton(projectName1).getLocator).toBeVisible();
    await expect(projectsPage.projectCardButton(projectName2).getLocator).toBeVisible();

    await projectsPage.base.filterAdditionalButton.click();
    await expect(projectsPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await projectsPage.sortFilterDropdown.chooseOption('По алфавиту');
    await expect(projectsPage.projectCardButton(projectName1).getLocator).toBeVisible();
    await expect(projectsPage.projectCardButton(projectName2).getLocator).toBeVisible();

    let projectTitles = await projectsPage.projectCardTitleBlock('').getLocator.allInnerTexts();
    expect(projectTitles, 'Проверка сортировки по алфавиту').toEqual(alphabeticallySortedTitles);

    await projectsPage.sortFilterDropdown.chooseOption('Сначала новые');
    await expect(projectsPage.projectCardButton(projectName1).getLocator).toBeVisible();
    await expect(projectsPage.projectCardButton(projectName2).getLocator).toBeVisible();

    projectTitles = await projectsPage.projectCardTitleBlock('').getLocator.allInnerTexts();
    expect(projectTitles, 'Проверка сортировки по новым').toEqual(createdAtSortedTitles);
  });

  test('#ID-107459 Найти тег при создание проекта', async ({ projectsPage, projectsModulesIndividualPage, apiHelper }) => {
    const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
    const projectData = await apiHelper.createProject([], projectModel);
    await apiHelper.workshop.setContentTags(projectData.id, [tagModel], TaggedEntityTypeEnum.MODULE);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(PROJECT_TYPE.INDIVIDUAL);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsModulesIndividualPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsModulesIndividualPage.tagsDropdown.findAndChooseOption(tagModel.tagName);
    await expect(projectsModulesIndividualPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
  });

  test('#ID-107284 Найти тег при создание экзаменационного проекта', async ({ projectsPage, projectsExamsPage, apiHelper }) => {
    const examModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id });
    const examData = await apiHelper.teacher.saveExamModuleSettings(examModel);
    await apiHelper.workshop.setContentTags(examData.id, [tagModel], TaggedEntityTypeEnum.MODULE);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();

    await projectsPage.createProjectButton.click();
    await expect(projectsPage.modal.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsPage.modal.projectTypeDropdown.chooseOption(PROJECT_TYPE.EXAM);
    await projectsPage.modal.createProjectButton.click();
    await expect(projectsExamsPage.createProjectHeaderBlock.getLocator).toBeVisible();

    await projectsExamsPage.tagsDropdown.findAndChooseOption(tagModel.tagName);
    await expect(projectsExamsPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
  });

  test.fail(
    '#ID-118215 Удалить задание из проекта [https://jira.21-school.ru/browse/PFE-700]',
    async ({ projectsModulesIndividualPage, apiHelper }) => {
      const taskData = await apiHelper.createGitLabTask();
      const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
      const projectData = await apiHelper.createProject([taskData.id], projectModel);

      await projectsModulesIndividualPage.openMaterialsProjectCard(projectData.id);
      await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
      await expect(projectsModulesIndividualPage.taskTitleTextBlock.getLocator).toHaveText(taskData.title);

      await projectsModulesIndividualPage.deleteTaskButton.click();
      await expect(projectsModulesIndividualPage.modal.deleteTaskFromProjectHeaderBlock.getLocator).toBeVisible();

      await projectsModulesIndividualPage.modal.yesDeleteTaskButton.click();
      await expect(projectsModulesIndividualPage.addTaskWarningTextBlock.getLocator).toBeVisible();
      await expect.soft(projectsModulesIndividualPage.createNewTaskButton.getLocator).toBeVisible();
      await expect.soft(projectsModulesIndividualPage.addFromBankButton.getLocator).toBeVisible();
    },
  );

  test.fail(
    '#ID-118216 Отредактировать задание в проекте [https://jira.21-school.ru/browse/PFE-700]',
    async ({ projectsModulesIndividualPage, tasksSetPage, apiHelper }) => {
      const taskData = await apiHelper.createGitLabTask();
      const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
      const projectData = await apiHelper.createProject([taskData.id], projectModel);

      await projectsModulesIndividualPage.openMaterialsProjectCard(projectData.id);
      await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
      await expect(projectsModulesIndividualPage.taskTitleTextBlock.getLocator).toHaveText(taskData.title);

      await projectsModulesIndividualPage.editTaskButton.click();
      await expect(tasksSetPage.base.pageHeaderBlock(taskData.title).getLocator).toBeVisible();
    },
  );
});
