import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA, FILE_DATA, PROJECT_TYPE, TASK_LOCATION_TYPE, TASK_SOLUTION_TYPE, TASK_TEAM_OPTIONS_TYPE } from '../../../../../../utils/data';

import { DataHelper } from '../../../../../../utils/helpers';
import * as Models from '../../../../../../tests-api/model/request';
import { ModuleExecutionType } from '../../../../../../utils/graphql/generated/schema.generated';

const toastMessage = { add: 'Задание сохранено', publish: 'Контент успешно опубликован!' };

test.describe('Администратор продукта → Материалы → Задания → Общая информация', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-118226 Отредактировать задание', async ({ tasksPage, tasksSetPage, apiHelper }) => {
    const tagModel = new Models.ContentTagRequest();
    const contentModel = new Models.TaskContentRequest();

    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });

    await tasksSetPage.openMaterialsTaskCard(taskData.id);
    await expect(tasksSetPage.base.pageHeaderBlock(taskData.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.base.saveButton.getLocator).toBeDisabled();

    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.EXAM);

    await tasksSetPage.base.saveButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(tasksSetPage.base.pageHeaderBlock(taskData.title).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskData.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.EXAM);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskData.title);
    await expect(tasksPage.taskCardBlock(taskData.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskData.title).getLocator).toHaveText(taskData.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskData.title).getLocator).toHaveText(tagModel.tagName);
  });

  test('#ID-118243 Отредактировать групповое задание', async ({ tasksPage, tasksSetPage, apiHelper }) => {
    const tagModel = new Models.ContentTagRequest();
    const teamSettingModel = new Models.TaskTeamSettingRequest();

    const contentModel = new Models.TaskContentRequest();
    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.GROUP });
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });

    await tasksSetPage.openMaterialsTaskCard(taskData.id);
    await expect(tasksSetPage.base.pageHeaderBlock(taskData.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.base.saveButton.getLocator).toBeDisabled();

    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.teamFormatDropdown.chooseOption(TASK_TEAM_OPTIONS_TYPE.MANUAL);
    await tasksSetPage.teamLocationDropdown.chooseOption(TASK_LOCATION_TYPE.GLOBAL);
    await tasksSetPage.taskSettingsMinField.fill(teamSettingModel.minAmountMember.toString());
    await tasksSetPage.taskSettingsMaxField.fill(teamSettingModel.maxAmountMember.toString());

    await tasksSetPage.taskSettingsCheckbox.click();
    await tasksSetPage.durationAutoDisbandmentField.fill(teamSettingModel.durationAutoDisbandment.toString());

    await tasksSetPage.base.saveButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(tasksSetPage.base.pageHeaderBlock(taskData.title).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskData.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.GROUP);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.teamFormatDropdown.getLocator).toHaveText(TASK_TEAM_OPTIONS_TYPE.MANUAL);
    await expect.soft(tasksSetPage.teamLocationDropdown.getLocator).toHaveText(TASK_LOCATION_TYPE.GLOBAL);
    await expect.soft(tasksSetPage.taskSettingsMinField.getLocator).toHaveValue(teamSettingModel.minAmountMember.toString());
    await expect.soft(tasksSetPage.taskSettingsMaxField.getLocator).toHaveValue(teamSettingModel.maxAmountMember.toString());
    await expect.soft(tasksSetPage.durationAutoDisbandmentField.getLocator).toHaveValue(teamSettingModel.durationAutoDisbandment.toString());

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskData.title);
    await expect(tasksPage.taskCardBlock(taskData.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskData.title).getLocator).toHaveText(taskData.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskData.title).getLocator).toHaveText(tagModel.tagName);
  });

  test('#ID-118229 Опубликовать задание', async ({ tasksSetPage, apiHelper }) => {
    const warningToastMessage = 'Требуется перерасчёт баллов по автотестам';
    const contentModel = new Models.TaskContentRequest();

    const taskModel = new Models.TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });

    const images = await apiHelper.dictionary.getGitlabDockerImagesForAutoQA();
    const image = DataHelper.getRandomElement(images).name;

    const refs = await apiHelper.systemAdmin.getGitlabRepositoryTags(taskData.id);
    const ref = DataHelper.getRandomElement(refs).release;

    const languages = await apiHelper.systemAdmin.getGitlabLanguagesToPublish(taskData.id, ref);
    const language = DataHelper.getRandomElement(languages);

    await tasksSetPage.openMaterialsTaskCard(taskData.id);
    await expect(tasksSetPage.base.pageHeaderBlock(taskData.title).getLocator).toBeVisible();
    await expect(tasksSetPage.gitFooterErrorBlock.getLocator).toHaveText('Задание не опубликовано');

    await tasksSetPage.gitPublishButton.click();
    await expect(tasksSetPage.taskPublishModal.taskPublishHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.taskPublishModal.contentVersionDropdown.chooseOption(ref);
    await tasksSetPage.taskPublishModal.languageDropdown.chooseOption(language);
    await tasksSetPage.taskPublishModal.imageDropdown.chooseOption(image);

    await tasksSetPage.taskPublishModal.publishButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.publish).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.toastBlock(warningToastMessage).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.gitProjectVersionBlock.getLocator).toContainText(ref);
    await expect.soft(tasksSetPage.gitProjectImageBlock.getLocator).toContainText(image);
    await expect.soft(tasksSetPage.gitMasterBlock.getLocator).toBeVisible();
    await expect.soft(tasksSetPage.gitPublicBlock.getLocator).toBeVisible();
  });

  test('#ID-118235 Перейти к проектам', async ({ tasksSetPage, projectsPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();

    await tasksSetPage.openMaterialsTaskCard(taskData.id);
    await expect(tasksSetPage.projectsBlock.getLocator).toBeVisible();

    await tasksSetPage.projectsGoToProjectsButton.click();
    await expect(projectsPage.projectsHeaderBlock.getLocator).toBeVisible();
  });

  test('#ID-118236 Загрузить дополнительные материалы', async ({ tasksSetPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();

    await tasksSetPage.openMaterialsTaskCard(taskData.id);
    await expect(tasksSetPage.additionalInfoBlock.getLocator).toBeVisible();

    await tasksSetPage.additionalInfoFileField.setInputFiles(FILE_DATA.IMAGE.JPEG);
    await expect(tasksSetPage.additionalInfoPreviewFileBlock.getLocator).toBeVisible();

    await tasksSetPage.base.saveButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
  });

  test('#ID-118252 Перейти к привязанному проекту', async ({ tasksSetPage, projectsModulesIndividualPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();
    const projectModel = new Models.ModuleMetaRequest({ executionType: ModuleExecutionType.INDIVIDUAL });
    const projectData = await apiHelper.createProject([taskData.id], projectModel);

    await tasksSetPage.openMaterialsTaskCard(taskData.id);
    await expect(tasksSetPage.projectsProjectCardButton.getLocator).toContainText(projectData.title);

    await tasksSetPage.projectsProjectCardButton.click();
    await expect(projectsModulesIndividualPage.base.pageHeaderBlock(projectData.title).getLocator).toBeVisible();
  });

  test.fail('#ID-118238 Удалить дополнительные материалы [не отображается загруженный файл]', async ({ tasksSetPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();

    const taskFileModel = new Models.TaskFileRequest();
    const contentModel = new Models.TaskContentRequest();

    await tasksSetPage.openMaterialsTaskCard(taskData.id);
    await expect(tasksSetPage.additionalInfoBlock.getLocator).toBeVisible();

    const taskModel = new Models.TaskMetaRequest({ attachmentFiles: [taskFileModel] });
    await apiHelper.workshop.saveTask({ taskId: taskData.id, taskMeta: taskModel, content: contentModel });

    await expect(tasksSetPage.additionalInfoPreviewFileBlock.getLocator).toBeVisible();

    await tasksSetPage.additionalInfoPreviewFileDeleteIconButton.click();
    await expect(tasksSetPage.additionalInfoPreviewFileBlock.getLocator).toBeHidden();

    await tasksSetPage.base.saveButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
  });
});
