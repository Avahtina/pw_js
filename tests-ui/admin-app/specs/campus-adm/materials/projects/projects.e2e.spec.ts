import { expect, test } from '../../../../fixtures/employee.fixtures';
import { ATTEMPT_COUNT_FORMULA, AUTH_DATA } from '../../../../../../utils/data';

import * as Model from '../../../../../../tests-api/model/request';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';
import { ModuleExecutionType, ScopeEnum, TaggedEntityTypeEnum } from '../../../../../../utils/graphql/generated/schema.generated';

let stageData: { id: string; name: string };

test.describe('Администратор кампуса → Материалы → Проекты', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    const stagesData = await apiHelper.systemAdmin.getStages();
    stageData = DataHelper.getRandomElement(stagesData);
  });

  test('#ID-118444 Перейти в карточку проекта без задания', async ({ projectsPage, projectsModulesIndividualPage, apiHelper }) => {
    const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL, stageId: Number(stageData.id) });
    const projectData = await apiHelper.createProject([], projectModel);

    const tagModel = new Model.ContentTagRequest();
    await apiHelper.workshop.setContentTags(projectData.id, [tagModel], TaggedEntityTypeEnum.MODULE);

    const subjectsData = await apiHelper.dictionary.getSubjects();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();
    await expect(projectsPage.createProjectButton.getLocator).toBeHidden();

    await projectsPage.base.filterSearchBarField.fill(projectData.title);
    await expect(projectsPage.projectCardButton(projectData.title).getLocator).toBeVisible();

    await projectsPage.projectCardButton(projectData.title).click();
    await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(projectsModulesIndividualPage.base.saveButton.getLocator).toBeHidden();

    await expect.soft(projectsModulesIndividualPage.titleField.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.titleField.getLocator).toHaveValue(projectModel.title);

    await expect.soft(projectsModulesIndividualPage.descriptionField.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.descriptionField.getLocator).toHaveValue(projectModel.idea);

    await expect.soft(projectsModulesIndividualPage.tagsField.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);

    await expect.soft(projectsModulesIndividualPage.subjectField.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await expect.soft(projectsModulesIndividualPage.stageField.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.stageDropdown.getLocator).toHaveText(stageData.name);

    await expect.soft(projectsModulesIndividualPage.durationField.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());

    await expect.soft(projectsModulesIndividualPage.attemptCountingFormulaField.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.attemptCountingFormulaDropdown.getLocator).toHaveText(ATTEMPT_COUNT_FORMULA.MAX);
    await expect.soft(projectsModulesIndividualPage.limitedAttemptsSwitch.getLocator).toBeDisabled();

    await expect.soft(projectsModulesIndividualPage.createNewTaskButton.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.addFromBankButton.getLocator).toBeDisabled();
    await expect.soft(projectsModulesIndividualPage.scopeLevelField.getLocator).toBeDisabled();
  });

  test.fail(
    '#ID-118445 Перейти в карточку проекта с заданием [https://jira.21-school.ru/browse/PFE-700]',
    async ({ projectsPage, projectsModulesIndividualPage, tasksSetPage, apiHelper }) => {
      const taskData = await apiHelper.createGitLabTask();
      const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL, stageId: Number(stageData.id) });
      const projectData = await apiHelper.createProject([taskData.id], projectModel);

      const subjectsData = await apiHelper.dictionary.getSubjects();
      const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', projectModel.subjectId);

      await projectsPage.openMaterialsProjects();
      await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();
      await expect(projectsPage.createProjectButton.getLocator).toBeHidden();

      await projectsPage.base.filterSearchBarField.fill(projectData.title);
      await expect(projectsPage.projectCardButton(projectData.title).getLocator).toBeVisible();

      await projectsPage.projectCardButton(projectData.title).click();
      await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
      await expect.soft(projectsModulesIndividualPage.base.saveButton.getLocator).toBeHidden();

      await expect.soft(projectsModulesIndividualPage.titleField.getLocator).toBeDisabled();
      await expect.soft(projectsModulesIndividualPage.titleField.getLocator).toHaveValue(projectModel.title);

      await expect.soft(projectsModulesIndividualPage.descriptionField.getLocator).toBeDisabled();
      await expect.soft(projectsModulesIndividualPage.descriptionField.getLocator).toHaveValue(projectModel.idea);

      await expect.soft(projectsModulesIndividualPage.tagsField.getLocator).toBeDisabled();
      await expect.soft(projectsModulesIndividualPage.tagsDropdown.getLocator).toBeEmpty();

      await expect.soft(projectsModulesIndividualPage.subjectField.getLocator).toBeDisabled();
      await expect.soft(projectsModulesIndividualPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

      await expect.soft(projectsModulesIndividualPage.stageField.getLocator).toBeDisabled();
      await expect.soft(projectsModulesIndividualPage.stageDropdown.getLocator).toHaveText(stageData.name);

      await expect.soft(projectsModulesIndividualPage.durationField.getLocator).toBeDisabled();
      await expect.soft(projectsModulesIndividualPage.durationField.getLocator).toHaveValue(projectModel.duration.toString());

      await expect.soft(projectsModulesIndividualPage.attemptCountingFormulaField.getLocator).toBeDisabled();
      await expect.soft(projectsModulesIndividualPage.attemptCountingFormulaDropdown.getLocator).toHaveText(ATTEMPT_COUNT_FORMULA.MAX);
      await expect.soft(projectsModulesIndividualPage.limitedAttemptsSwitch.getLocator).toBeDisabled();

      await expect.soft(projectsModulesIndividualPage.showTaskButton.getLocator).toBeVisible();
      await expect.soft(projectsModulesIndividualPage.createNewTaskButton.getLocator).toBeHidden();
      await expect.soft(projectsModulesIndividualPage.addFromBankButton.getLocator).toBeHidden();
      await expect.soft(projectsModulesIndividualPage.scopeLevelField.getLocator).toBeDisabled();

      await projectsModulesIndividualPage.showTaskButton.click();
      await expect(tasksSetPage.base.pageHeaderBlock(taskData.title).getLocator).toBeVisible();
    },
  );

  test('#ID-118446 Перейти в карточку экзаменационного проекта', async ({ projectsPage, projectsExamsPage, apiHelper }) => {
    const examModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id, scope: ScopeEnum.GLOBAL });
    const examData = await apiHelper.teacher.saveExamModuleSettings(examModel);

    const subjectsData = await apiHelper.dictionary.getSubjects();
    const subjectData = DataHelper.getElementByProperty(subjectsData, 'id', examModel.subjectId);

    const tagModel = new Model.ContentTagRequest();
    await apiHelper.workshop.setContentTags(examData.id, [tagModel], TaggedEntityTypeEnum.MODULE);

    await projectsPage.openMaterialsProjects();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();
    await expect(projectsPage.createProjectButton.getLocator).toBeHidden();

    await projectsPage.base.filterSearchBarField.fill(examData.title);
    await expect(projectsPage.projectCardButton(examData.title).getLocator).toBeVisible();

    await projectsPage.projectCardButton(examData.title).click();
    await expect(projectsExamsPage.base.pageHeaderBlock(examData.title).getLocator).toBeVisible();
    await expect.soft(projectsExamsPage.base.saveButton.getLocator).toBeHidden();

    await expect.soft(projectsExamsPage.titleField.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.titleField.getLocator).toHaveValue(examModel.goalName);

    await expect.soft(projectsExamsPage.descriptionField.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.descriptionField.getLocator).toHaveValue(examModel.idea);

    await expect.soft(projectsExamsPage.tagsField.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);

    await expect.soft(projectsExamsPage.subjectField.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.subjectDropdown.getLocator).toHaveText(subjectData.name);

    await expect.soft(projectsExamsPage.stageField.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.stageDropdown.getLocator).toHaveText(stageData.name);

    await expect.soft(projectsExamsPage.durationField.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.durationField.getLocator).toHaveValue(examModel.laboriousness.toString());

    await expect.soft(projectsExamsPage.attemptCountingFormulaField.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.attemptCountingFormulaDropdown.getLocator).toHaveText(ATTEMPT_COUNT_FORMULA.MAX);

    await expect.soft(projectsExamsPage.maxAttemptsField.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.limitedAttemptsSwitch.getLocator).toBeDisabled();
    await expect.soft(projectsExamsPage.publicationLevelField.getLocator).toBeDisabled();
  });

  test('#ID-118442 Отфильтровать записи', async ({ projectsPage, apiHelper }) => {
    const softSkillsData = await apiHelper.systemAdmin.getSoftSkillTypes();
    const softSkillData = DataHelper.getRandomElement(softSkillsData);

    const taskModel = new Model.TaskMetaRequest({ softSkillTypes: [{ id: softSkillData.id, power: 100 }] });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
    const projectData = await apiHelper.createProject([taskData.id], projectModel);

    const examModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id, scope: ScopeEnum.GLOBAL });
    const examData = await apiHelper.teacher.saveExamModuleSettings(examModel);

    const tagModel = new Model.ContentTagRequest();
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

  test('#ID-118443 Отсортировать записи', async ({ projectsPage, apiHelper }) => {
    const generalPrefix = `test ${GeneratorHelper.numberStr(4)}`;

    const projectName1 = `${generalPrefix} ${GeneratorHelper.productName()}`;
    const projectModel = new Model.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL, title: projectName1 });
    await apiHelper.createProject([], projectModel);

    const projectName2 = `${generalPrefix} ${GeneratorHelper.productName()}`;
    const examModel = new Model.ExamModuleSettingsRequest({ stageId: stageData.id, goalName: projectName2, scope: ScopeEnum.GLOBAL });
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
});
