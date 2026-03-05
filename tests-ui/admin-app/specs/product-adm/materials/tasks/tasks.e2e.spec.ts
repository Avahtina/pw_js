/* eslint-disable @typescript-eslint/no-explicit-any,@typescript-eslint/no-unsafe-argument */
import fs from 'fs';
import yaml from 'js-yaml';

import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA, PROJECT_TYPE, TASK_QUICK_ACTION_TYPE, TASK_SOLUTION_TYPE } from '@utils/data';

import * as Models from '@api/model/request';
import { DataHelper, GeneratorHelper } from '@utils/helpers';
import { ContentTagTypeEnum, ModuleExecutionType, TaggedEntityTypeEnum } from '@utils/graphql/generated/schema.generated';

const toastAddMessage = 'Задание сохранено';
const unpublishedTaskText = 'Задание не опубликовано';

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
    await expect(tasksSetPage.base.toastBlock(toastAddMessage).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.INDIVIDUAL);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText(unpublishedTaskText);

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
    await expect(tasksSetPage.base.toastBlock(toastAddMessage).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.GROUP);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText(unpublishedTaskText);

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardButton(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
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
    await expect(tasksSetPage.base.toastBlock(toastAddMessage).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.EXAM);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText(unpublishedTaskText);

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
    await expect(tasksSetPage.base.toastBlock(toastAddMessage).getLocator).toBeVisible();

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
    await expect(tasksSetPage.base.toastBlock(toastAddMessage).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.INTERNSHIP);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText(unpublishedTaskText);

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardButton(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118417 Создание чек-листа. Экспортировать запись', async ({ tasksPage, tasksChecklistPage, apiHelper }) => {
    const checklistMainModel = new Models.ChecklistMainRequest();
    const checklistSectionModel = new Models.ChecklistSectionRequest();
    const checklistQuestionModel = new Models.ChecklistQuestionRequest();

    const directories = await apiHelper.systemAdmin.loadDictsForChecklist();
    const language = DataHelper.getRandomElement(directories.language);
    const criterionScale = DataHelper.getRandomElement(directories.criterionScale);
    // TODO Вернуть после исправления https://jira.21-school.ru/browse/PFE-846
    // const kindQuestions = DataHelper.getRandomElement(directories.kindQuestions);

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createCheckListButton.click();
    await expect(tasksChecklistPage.checkListHeaderBlock.getLocator).toBeVisible();
    await expect.soft(tasksChecklistPage.exportButton.getLocator).toBeDisabled();

    await tasksChecklistPage.mainInfoLanguagesDropdown.chooseOption(language.value);
    await tasksChecklistPage.mainInfoTitleField.fill(checklistMainModel.name);
    await tasksChecklistPage.mainInfoDescriptionField.fill(checklistMainModel.comment);
    await tasksChecklistPage.mainInfoIntroductionField.fill(checklistMainModel.introduction);
    await tasksChecklistPage.mainInfoInstructionField.fill(checklistMainModel.guidelines);
    await tasksChecklistPage.mainInfoQuickActionsDropdown.chooseOption(TASK_QUICK_ACTION_TYPE[checklistMainModel.quickActions[0]]);

    // TODO Вернуть после исправления https://jira.21-school.ru/browse/PFE-846
    // await tasksChecklistPage.sectionCategoryDropdown(1).chooseOption(kindQuestions.description);
    await tasksChecklistPage.sectionCategoryDropdown(1).chooseOption('Основная');
    await tasksChecklistPage.sectionTitleField(1).fill(checklistSectionModel.name);
    await tasksChecklistPage.sectionDescriptionField(1).fill(checklistSectionModel.description);

    await tasksChecklistPage.questionTitleField(1).fill(checklistQuestionModel.name);
    await tasksChecklistPage.questionDescriptionField(1).fill(checklistQuestionModel.description);
    await tasksChecklistPage.questionAnswerTypeDropdown(1).chooseOption(criterionScale.description);

    const [download] = await Promise.all([tasksChecklistPage.page.waitForEvent('download'), tasksChecklistPage.exportButton.click()]);
    const content = fs.readFileSync(await download.path(), 'utf8');
    const file = yaml.load(content) as any;

    // Общая информация
    expect(file.language, 'Проверка поля «Язык»').toBe(language.key);
    expect(file.name, 'Проверка поля «Название»').toContain(checklistMainModel.name);
    expect(file.comment, 'Проверка поля «Комментарий»').toContain(checklistMainModel.comment);
    expect(file.introduction, 'Проверка поля «Введение»').toContain(checklistMainModel.introduction);
    expect(file.guidelines, 'Проверка поля «Инструкция к проверке»').toContain(checklistMainModel.guidelines);
    expect(file.quick_actions, 'Проверка поля «Быстрые действия»').toContain(checklistMainModel.quickActions[0]);

    // Секция 1
    expect(file.sections[0].kind, 'Проверка поля «Категория секции»').toBe('1');
    expect(file.sections[0].name, 'Проверка поля «Название»').toContain(checklistSectionModel.name);
    expect(file.sections[0].description, 'Проверка поля «Описание»').toContain(checklistSectionModel.description);
    // Вопрос 1
    expect(file.sections[0].questions[0].name, 'Проверка поля «Название»').toContain(checklistQuestionModel.name);
    expect(file.sections[0].questions[0].description, 'Проверка поля «Описание»').toContain(checklistQuestionModel.description);
    expect(file.sections[0].questions[0].rating, 'Проверка поля «Рейтинг»').toBe(criterionScale.id);
  });

  test.fail('#ID-118218 Отфильтровать задания [https://jira.21-school.ru/browse/PFE-700]', async ({ apiHelper, tasksPage }) => {
    const softSkillsData = await apiHelper.businessAdmin.getSoftSkillTypes();
    const softSkillData = DataHelper.getRandomElement(softSkillsData);

    // Задание с навыком и тегом без проекта
    const contentModel = new Models.TaskContentRequest();
    const taskModel1 = new Models.TaskMetaRequest({ softSkillTypes: [{ id: softSkillData.id, power: 100 }] });
    const taskData1 = await apiHelper.workshop.saveTask({ taskMeta: taskModel1, content: contentModel });

    const tagModel = new Models.ContentTagRequest({ tagType: ContentTagTypeEnum.CUSTOM });
    await apiHelper.workshop.setContentTags(taskData1.id, [tagModel], TaggedEntityTypeEnum.TASK);

    // Задание без навыков и тегов с проектом
    const taskModel2 = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.GROUP });
    const taskData2 = await apiHelper.createGitLabTask(taskModel2);
    await apiHelper.createProject([taskData2.id]);

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskData1.title);
    await expect(tasksPage.taskCardButton(taskData1.title).getLocator).toBeVisible();

    await tasksPage.base.filterAdditionalButton.click();
    await expect(tasksPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await tasksPage.presentInProjectFilterDropdown.chooseOption('Вне проекта');
    await expect(tasksPage.taskCardButton(taskData1.title).getLocator).toBeVisible();

    await tasksPage.skillsFilterDropdown.chooseOption(`${softSkillData.name} (${softSkillData.tenantShortName})`);
    await expect(tasksPage.taskCardButton(taskData1.title).getLocator).toBeVisible();

    await tasksPage.typeProjectFilterDropdown.chooseOption(PROJECT_TYPE.INDIVIDUAL);
    await expect(tasksPage.taskCardButton(taskData1.title).getLocator).toBeVisible();

    await tasksPage.tagsFilterDropdown.findAndChooseOption(tagModel.tagName);
    await expect(tasksPage.taskCardButton(taskData1.title).getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskData2.title);
    await expect(tasksPage.base.emptyResultBlock.getLocator).toBeVisible();
    await expect(tasksPage.base.filterActiveIconBlock.getLocator).toBeVisible();

    await tasksPage.base.filterResetButton.click();
    await expect(tasksPage.base.filterActiveIconBlock.getLocator).toBeHidden();
    await expect(tasksPage.taskCardButton(taskData2.title).getLocator).toBeVisible();

    await tasksPage.presentInProjectFilterDropdown.chooseOption('В проекте');
    await expect(tasksPage.taskCardButton(taskData2.title).getLocator).toBeVisible();

    await tasksPage.typeProjectFilterDropdown.chooseOption(PROJECT_TYPE.GROUP);
    await expect(tasksPage.taskCardButton(taskData2.title).getLocator).toBeVisible();
  });

  test('#ID-118219 Отсортировать задания', async ({ tasksPage, apiHelper }) => {
    const generalPrefix = `test ${GeneratorHelper.numberStr(4)}`;
    const taskName1 = `${generalPrefix} ${GeneratorHelper.productName()}`;
    const taskName2 = `${generalPrefix} ${GeneratorHelper.productName()}`;

    const contentModel1 = new Models.TaskContentRequest();
    const taskModel1 = new Models.TaskMetaRequest({ title: taskName1 });
    await apiHelper.workshop.saveTask({ taskMeta: taskModel1, content: contentModel1 });

    const contentModel2 = new Models.TaskContentRequest();
    const taskModel2 = new Models.TaskMetaRequest({ title: taskName2 });
    await apiHelper.workshop.saveTask({ taskMeta: taskModel2, content: contentModel2 });

    const createdAtSortedTitles = [taskName1, taskName2];
    const alphabeticallySortedTitles = createdAtSortedTitles.sort((a, b) => a.localeCompare(b));

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(generalPrefix);
    await expect(tasksPage.taskCardButton(taskName1).getLocator).toBeVisible();
    await expect(tasksPage.taskCardButton(taskName2).getLocator).toBeVisible();

    await tasksPage.base.filterAdditionalButton.click();
    await expect(tasksPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await tasksPage.sortingFilterDropdown.chooseOption('Сначала новые');
    await expect(tasksPage.taskCardButton(taskName1).getLocator).toBeVisible();
    await expect(tasksPage.taskCardButton(taskName2).getLocator).toBeVisible();

    let taskTitles = await tasksPage.taskCardTitleBlock('').getLocator.allInnerTexts();
    expect(taskTitles, 'Проверка сортировки по новым').toEqual(createdAtSortedTitles);

    await tasksPage.sortingFilterDropdown.chooseOption('По алфавиту');
    await expect(tasksPage.taskCardButton(taskName1).getLocator).toBeVisible();
    await expect(tasksPage.taskCardButton(taskName2).getLocator).toBeVisible();

    taskTitles = await tasksPage.taskCardTitleBlock('').getLocator.allInnerTexts();
    expect(taskTitles, 'Проверка сортировки по алфавиту').toEqual(alphabeticallySortedTitles);
  });
});
