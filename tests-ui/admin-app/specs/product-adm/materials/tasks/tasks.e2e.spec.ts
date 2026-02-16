import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA, PROJECT_TYPE, TASK_SOLUTION_TYPE } from '../../../../../../utils/data';

import * as Model from '../../../../../../tests-api/model/request';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';
import { ContentTagTypeEnum, ModuleExecutionType, TaggedEntityTypeEnum } from '../../../../../../utils/graphql/generated/schema.generated';

const toastMessage = { add: 'Задание сохранено' };

test.describe('Администратор продукта → Материалы → Задания', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-118221 Новое задание. Создать новое задание типа «Индивидуальный проект»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Model.ContentTagRequest();
    const taskModel = new Model.TaskMetaRequest();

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
    await expect(tasksPage.taskCardBlock(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });
  test('#ID-118239 Новое задание. Создать новое задание типа «Групповой проект»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Model.ContentTagRequest();
    const taskModel = new Model.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.GROUP);
    await tasksSetPage.taskSolutionTypeDropdown.chooseOption(TASK_SOLUTION_TYPE.GITLAB);
    // await tasksSetPage.commandTypeDropdown.chooseOption(COMMAND_TYPE.RANDOM);
    // await expect.soft(tasksSetPage.teamLocationDropdown.getLocator).toHaveText(PROJECT_TYPE.GROUP);
    // await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.createTaskButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.GROUP);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText('Задание не опубликовано');

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardBlock(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118240 Новое задание. Создать новое задание типа «Экзаменационный проект»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Model.ContentTagRequest();
    const taskModel = new Model.TaskMetaRequest();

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
    await expect(tasksPage.taskCardBlock(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118241 Новое задание. Создать новое задание типа «Экзаменационный тест»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Model.ContentTagRequest();
    const taskModel = new Model.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.EXAM_TEST);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.PLATFORM);
    // await tasksSetPage.taskSolutionTypeDropdown.chooseOption(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.createTaskButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.EXAM_TEST);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.PLATFORM);
    // await expect.soft(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText('Задание не опубликовано');

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardBlock(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118242 Новое задание. Создать новое задание типа «Стажировка»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Model.ContentTagRequest();
    const taskModel = new Model.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.INTERNSHIP);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    // await tasksSetPage.taskSolutionTypeDropdown.chooseOption(TASK_SOLUTION_TYPE.GITLAB);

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
    await expect(tasksPage.taskCardBlock(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });

  test('#ID-118417 Создание чек-листа. Экспортировать запись', async ({ tasksPage, checkListPage, apiHelper }) => {
    const directories = await apiHelper.systemAdmin.loadDictsForChecklist();
    const language = DataHelper.getRandomElement(directories.language);
    // const criterionScale = DataHelper.getRandomElement(directories.criterionScale);
    // const kindQuestions = DataHelper.getRandomElement(directories.kindQuestions);

    // Общая информация
    const mainInfoTitle = GeneratorHelper.productName();
    // ...
    // Секция 1
    // ...

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createCheckListButton.click();
    await expect(checkListPage.checkListHeaderBlock.getLocator).toBeVisible();
    await expect.soft(checkListPage.exportButton.getLocator).toBeDisabled();

    await checkListPage.mainInfoLanguagesDropdown.chooseOption(language.value);
    await checkListPage.mainInfoTitleField.fill(mainInfoTitle);
  });

  test('#ID-118218 Отфильтровать задания', async ({ apiHelper, tasksPage }) => {
    const softSkillsData = await apiHelper.systemAdmin.getSoftSkillTypes();
    const softSkillData = DataHelper.getRandomElement(softSkillsData);
    const contentModel = new Model.TaskContentRequest();
    const taskModel = new Model.TaskMetaRequest({
      taskExecutionType: ModuleExecutionType.GROUP,
      softSkillTypes: [{ id: softSkillData.id, power: 100 }],
    });
    // let tagModel: Model.ContentTagRequest;
    // await apiHelper.workshop.setContentTags(taskData.id, [tagModel], TaggedEntityTypeEnum.TASK);
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });
    const tagModel = new Model.ContentTagRequest({
      tagName: `test-tag-${Date.now()}`,
      tagType: ContentTagTypeEnum.CUSTOM,
    });
    await apiHelper.workshop.setContentTags(taskData.id, [tagModel], TaggedEntityTypeEnum.TASK);

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskData.title);
    await expect(tasksPage.taskCardBlock(taskData.title).getLocator).toBeVisible();

    await tasksPage.base.filterAdditionalButton.click();
    await expect(tasksPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await tasksPage.typeProjectFilterDropdown.chooseOption('Групповой проект');
    await expect(tasksPage.taskCardTitleBlock(taskData.title).getLocator).toBeVisible();

    await tasksPage.presentInProjectFilterDropdown.chooseOption('Вне проекта');
    await expect(tasksPage.taskCardBlock(taskData.title).getLocator).toBeVisible();

    // await tasksPage.tagsFilterDropdown.findAndChooseOption(tagModel.tagName);
    // await expect(tasksPage.taskCardBlock(taskData.title).getLocator).toBeVisible();

    await tasksPage.skillFilterDropdown.chooseOption(softSkillData.name);
    // await expect(tasksPage.taskCardBlock(taskData.title).getLocator).toBeVisible();
  });

  test('#ID-118219 Отсортировать задания', async ({ tasksPage, apiHelper }) => {
    const contentModel1 = new Model.TaskContentRequest();
    const taskModel1 = new Model.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.GROUP });
    const taskData1 = await apiHelper.workshop.saveTask({ taskMeta: taskModel1, content: contentModel1 });

    const contentModel2 = new Model.TaskContentRequest();
    const taskModel2 = new Model.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData2 = await apiHelper.workshop.saveTask({ taskMeta: taskModel2, content: contentModel2 });

    const createdAtSortedTitles = [taskData1.title, taskData2.title];
    const alphabeticallySortedTitles = [taskData1.title, taskData2.title].sort((a, b) => a.localeCompare(b));

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    // await tasksPage.base.filterSearchBarField.fill(taskData1.title);
    // await expect(tasksPage.taskCardBlock(taskData1.title).getLocator).toBeVisible();

    // await tasksPage.base.filterSearchBarField.fill(taskData2.title);
    // await expect(tasksPage.taskCardBlock(taskData2.title).getLocator).toBeVisible();

    await tasksPage.base.filterAdditionalButton.click();
    await expect(tasksPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await tasksPage.sortingFilterDropdown.chooseOption('Сначала новые');
    await expect(tasksPage.taskCardBlock(taskData1.title).getLocator).toBeVisible();
    await expect(tasksPage.taskCardBlock(taskData2.title).getLocator).toBeVisible();

    let taskTitles = await tasksPage.taskCardTitleBlock('').getLocator.allInnerTexts();
    expect(taskTitles, 'Проверка сортировки по новым').toEqual(createdAtSortedTitles);

    await tasksPage.sortingFilterDropdown.chooseOption('По алфавиту');
    await expect(tasksPage.taskCardBlock(taskData1.title).getLocator).toBeVisible();
    await expect(tasksPage.taskCardBlock(taskData2.title).getLocator).toBeVisible();

    taskTitles = await tasksPage.taskCardTitleBlock('').getLocator.allInnerTexts();
    expect(taskTitles, 'Проверка сортировки по алфавиту').toEqual(alphabeticallySortedTitles);
  });

  test('#ID-118227 Новое задание.Отмена создания»', async ({ tasksPage, tasksSetPage }) => {
    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.cancelTaskButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();
  });
});
