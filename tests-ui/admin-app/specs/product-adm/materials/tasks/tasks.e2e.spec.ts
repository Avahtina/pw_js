/* eslint-disable @typescript-eslint/no-explicit-any */
import fs from 'fs';
import yaml from 'js-yaml';

import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA, PROJECT_TYPE, TASK_QUICK_ACTION_TYPE, TASK_SOLUTION_TYPE } from '../../../../../../utils/data';

import * as Models from '../../../../../../tests-api/model/request';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';
import { ContentTagTypeEnum, ModuleExecutionType, TaggedEntityTypeEnum } from '../../../../../../utils/graphql/generated/schema.generated';

const toastMessage = { add: 'Задание сохранено' };

test.describe('Администратор продукта → Материалы → Задания', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-118221 Новое задание. Создать новое задание типа «Индивидуальный проект»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Models.ContentTagRequest();
    const taskModel = new Models.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.INDIVIDUAL);
    await tasksSetPage.taskSolutionTypeDropdown.chooseOption(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.createTaskButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.INDIVIDUAL);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText('Задание не опубликовано');

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardButton(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118239 Новое задание. Создать новое задание типа «Групповой проект»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Models.ContentTagRequest();
    const taskModel = new Models.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.GROUP);
    await tasksSetPage.taskSolutionTypeDropdown.chooseOption(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.createTaskButton.click();
    // await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.GROUP);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText('Задание не опубликовано');

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardButton(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
    // TODO:описать необязательные поля при создании группового проекта(шкала)/уточнить про тост Успеха
  });

  test('#ID-118240 Новое задание. Создать новое задание типа «Экзаменационный проект»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Models.ContentTagRequest();
    const taskModel = new Models.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.EXAM);
    await tasksSetPage.taskSolutionTypeDropdown.chooseOption(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.createTaskButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.EXAM);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText('Задание не опубликовано');

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardButton(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118241 Новое задание. Создать новое задание типа «Экзаменационный тест»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Models.ContentTagRequest();
    const taskModel = new Models.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.EXAM_TEST);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.PLATFORM);

    await tasksSetPage.createTaskButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.EXAM_TEST);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.PLATFORM);

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardButton(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118242 Новое задание. Создать новое задание типа «Стажировка»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Models.ContentTagRequest();
    const taskModel = new Models.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.INTERNSHIP);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.createTaskButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.INTERNSHIP);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText('Задание не опубликовано');

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardButton(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118417 Создание чек-листа. Экспортировать запись', async ({ tasksPage, checkListPage, apiHelper }) => {
    const checklistMainModel = new Models.ChecklistMainRequest();
    const checklistSectionModel = new Models.ChecklistSectionRequest();
    const checklistQuestionModel = new Models.ChecklistQuestionRequest();

    const directories = await apiHelper.systemAdmin.loadDictsForChecklist();
    const language = DataHelper.getRandomElement(directories.language);
    const criterionScale = DataHelper.getRandomElement(directories.criterionScale);
    const kindQuestions = DataHelper.getRandomElement(directories.kindQuestions);

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createCheckListButton.click();
    await expect(checkListPage.checkListHeaderBlock.getLocator).toBeVisible();
    await expect.soft(checkListPage.exportButton.getLocator).toBeDisabled();

    await checkListPage.mainInfoLanguagesDropdown.chooseOption(language.value);
    await checkListPage.mainInfoTitleField.fill(checklistMainModel.name);
    await checkListPage.mainInfoDescriptionField.fill(checklistMainModel.comment);
    await checkListPage.mainInfoIntroductionField.fill(checklistMainModel.introduction);
    await checkListPage.mainInfoInstructionField.fill(checklistMainModel.guidelines);
    await checkListPage.mainInfoQuickActionsDropdown.fillAndChooseOption(TASK_QUICK_ACTION_TYPE[checklistMainModel.quickActions[0]]);

    await checkListPage.sectionCategoryDropdown(1).chooseOption(kindQuestions.description);
    await checkListPage.sectionTitleField(1).fill(checklistSectionModel.name);
    await checkListPage.sectionDescriptionField(1).fill(checklistSectionModel.description);

    await checkListPage.questionTitleField(1).fill(checklistQuestionModel.name);
    await checkListPage.questionDescriptionField(1).fill(checklistQuestionModel.description);
    await checkListPage.questionAnswerTypeDropdown(1).chooseOption(criterionScale.description);

    const [download] = await Promise.all([checkListPage.page.waitForEvent('download'), checkListPage.exportButton.click()]);
    const content = fs.readFileSync(await download.path(), 'utf8');
    const file = yaml.load(content) as any;

    expect(file.language, 'Проверка поля «language»').toBe(language.key);
    expect(file.name, 'Проверка поля «name»').toContain(checklistMainModel.name);
    expect(file.introduction, 'Проверка поля «introduction»').toContain(checklistMainModel.introduction);
    // TODO Описать оставшиеся поля в yaml файле
  });

  test('#ID-118218 Отфильтровать задания', async ({ apiHelper, tasksPage }) => {
    const softSkillsData = await apiHelper.systemAdmin.getSoftSkillTypes();
    const softSkillData = DataHelper.getRandomElement(softSkillsData);

    const contentModel = new Models.TaskContentRequest();
    const taskModel = new Models.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.GROUP,
      softSkillTypes: [{ id: softSkillData.id, power: 100 }],
    });
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });
    const tagModel = new Models.ContentTagRequest({ tagName: `test-tag-${Date.now()}`, tagType: ContentTagTypeEnum.CUSTOM });
    await apiHelper.workshop.setContentTags(taskData.id, [tagModel], TaggedEntityTypeEnum.TASK);

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskData.title);
    await expect(tasksPage.taskCardButton(taskData.title).getLocator).toBeVisible();

    await tasksPage.base.filterAdditionalButton.click();
    await expect(tasksPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await tasksPage.typeProjectFilterDropdown.chooseOption('Групповой проект');
    await expect(tasksPage.taskCardButton(taskData.title).getLocator).toBeVisible();

    await tasksPage.presentInProjectFilterDropdown.chooseOption('Вне проекта');
    await expect(tasksPage.taskCardButton(taskData.title).getLocator).toBeVisible();

    // await tasksPage.skillsFilterDropdown.chooseOption(softSkillData.name);
    // await expect(tasksPage.taskCardButton(taskData.title).getLocator).toBeVisible();

    // await tasksPage.tagsFilterDropdown.findAndChooseOption(tagModel.tagName);
    // await expect(tasksPage.taskCardBlock(taskData.title).getLocator).toBeVisible();

    // TODO:добавить фильтрацию по навыкам и тегам
  });

  test('#ID-118219 Отсортировать задания', async ({ tasksPage, apiHelper }) => {
    const generalPrefix = `test ${GeneratorHelper.numberStr(4)}`;

    const taskName1 = `${generalPrefix} ${GeneratorHelper.productName()}`;
    const taskName2 = `${generalPrefix} ${GeneratorHelper.productName()}`;

    const contentModel1 = new Models.TaskContentRequest();
    const taskModel1 = new Models.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.GROUP,
      title: taskName1,
    });

    const contentModel2 = new Models.TaskContentRequest();
    const taskModel2 = new Models.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.INDIVIDUAL,
      title: taskName2,
    });

    const taskData1 = await apiHelper.workshop.saveTask({ taskMeta: taskModel1, content: contentModel1 });
    const taskData2 = await apiHelper.workshop.saveTask({ taskMeta: taskModel2, content: contentModel2 });
    expect(taskData1.title).toBe(taskName1);
    expect(taskData2.title).toBe(taskName2);

    const createdAtSortedTitles = [taskName1, taskName2];
    const alphabeticallySortedTitles = createdAtSortedTitles.sort((a, b) => a.localeCompare(b));

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(generalPrefix);
    await expect(tasksPage.taskCardButton(taskName1).getLocator).toBeVisible();
    await expect(tasksPage.taskCardButton(taskName2).getLocator).toBeVisible();

    await tasksPage.base.filterAdditionalButton.click();
    await expect(tasksPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await tasksPage.sortingNewFilterDropdown.chooseOption('По алфавиту');
    await expect(tasksPage.taskCardButton(taskName1).getLocator).toBeVisible();
    await expect(tasksPage.taskCardButton(taskName2).getLocator).toBeVisible();

    let taskTitles = await Promise.all([
      tasksPage.taskCardTitleBlock(taskName1).getLocator.textContent(),
      tasksPage.taskCardTitleBlock(taskName2).getLocator.textContent(),
    ]);
    expect(taskTitles, 'Проверка сортировки по алфавиту').toEqual(alphabeticallySortedTitles);

    await tasksPage.sortingAscFilterDropdown.chooseOption('Сначала новые');
    await expect(tasksPage.taskCardButton(taskName1).getLocator).toBeVisible();
    await expect(tasksPage.taskCardButton(taskName2).getLocator).toBeVisible();

    taskTitles = await Promise.all([
      tasksPage.taskCardTitleBlock(taskName1).getLocator.textContent(),
      tasksPage.taskCardTitleBlock(taskName2).getLocator.textContent(),
    ]);
    expect(taskTitles, 'Проверка сортировки по новым').toEqual(createdAtSortedTitles);
  });
});
