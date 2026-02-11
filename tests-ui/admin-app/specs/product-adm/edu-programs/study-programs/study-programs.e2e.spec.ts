import { AUTH_DATA } from '../../../../../../utils/data';
import { expect, test } from '../../../../fixtures/employee.fixtures';

import { CommonHelper, GeneratorHelper, PluralHelper } from '../../../../../../utils/helpers';
import { CourseMetaRequest, StudyProgramRequest } from '../../../../../../tests-api/model/request';
import { CourseType, S21StudyProgramCourseInput } from '../../../../../../utils/graphql/generated/schema.generated';

const publishStatus = { publish: 'Опубликована', unpublish: 'Не опубликована' };

test.describe('Администратор продукта → Образовательные программы → Учебные программы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-86439 Добавить программу', async ({ studyProgramsPage, studyProgramsCardPage }) => {
    const courseCountLabel = PluralHelper.getCourseLabel(0);
    const studyProgramName = CommonHelper.getUnique(GeneratorHelper.productName());

    await studyProgramsPage.openStudyPrograms();
    await expect(studyProgramsPage.studyProgramsHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.createProgramButton.click();
    await expect(studyProgramsPage.modal.studyProgramTitleHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.modal.studyProgramTitleField.fill(studyProgramName);
    await studyProgramsPage.modal.saveButton.click();
    await expect(studyProgramsPage.base.toastBlock('Учебная программа создана').getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramName);
    await expect.soft(studyProgramsCardPage.noCoursesHereYetStubTitleBlock.getLocator).toBeVisible();

    await studyProgramsCardPage.breadcrumbStudyProgramsButton.click();
    await expect(studyProgramsPage.studyProgramsHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.base.filterSearchBarField.fill(studyProgramName);
    await expect(studyProgramsPage.programItemBlock(studyProgramName).getLocator).toBeVisible();

    const courseCells = await studyProgramsPage.programItemValuesBlock(studyProgramName).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.unpublish);
    expect.soft(courseCells[1], 'Проверка колонки «Учебная программа»').toEqual(studyProgramName);
    expect.soft(courseCells[2], 'Проверка колонки «Количество курсов»').toEqual(courseCountLabel);
  });

  test('#ID-86444 Переименовать программу', async ({ studyProgramsPage, apiHelper }) => {
    const courseCountLabel = PluralHelper.getCourseLabel(0);
    const studyProgramData = await apiHelper.s21StudyProgram.createStudyProgram();

    const newStudyProgramName = CommonHelper.getUnique(GeneratorHelper.productName());
    const updateStudyProgram = `Учебная программа ${newStudyProgramName} обновлена`;

    await studyProgramsPage.openStudyPrograms();
    await expect(studyProgramsPage.studyProgramsHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.base.filterSearchBarField.fill(studyProgramData.name);
    await expect(studyProgramsPage.programItemBlock(studyProgramData.name).getLocator).toBeVisible();

    await studyProgramsPage.programItemContextMenuAction(studyProgramData.name).chooseOption('Переименовать');
    await expect(studyProgramsPage.modal.studyProgramTitleHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.modal.studyProgramTitleField.fill(newStudyProgramName);
    await studyProgramsPage.modal.saveButton.click();
    await expect(studyProgramsPage.base.toastBlock(updateStudyProgram).getLocator).toBeVisible();

    await studyProgramsPage.base.filterSearchBarField.fill(newStudyProgramName);
    await expect(studyProgramsPage.programItemBlock(newStudyProgramName).getLocator).toBeVisible();

    const courseCells = await studyProgramsPage.programItemValuesBlock(newStudyProgramName).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.unpublish);
    expect.soft(courseCells[1], 'Проверка колонки «Учебная программа»').toEqual(newStudyProgramName);
    expect.soft(courseCells[2], 'Проверка колонки «Количество курсов»').toEqual(courseCountLabel);
  });

  test('#ID-111514 Найти программу', async ({ studyProgramsPage, apiHelper }) => {
    const notExistStudyProgramName = GeneratorHelper.productName();
    const studyProgramData = await apiHelper.s21StudyProgram.createStudyProgram();

    await studyProgramsPage.openStudyPrograms();
    await expect(studyProgramsPage.studyProgramsHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.base.filterSearchBarField.fill(studyProgramData.name);
    await expect(studyProgramsPage.programItemBlock(studyProgramData.name).getLocator).toBeVisible();

    await studyProgramsPage.base.filterSearchBarField.fill(notExistStudyProgramName);
    await expect(studyProgramsPage.base.emptyResultBlock.getLocator).toBeVisible();
  });

  test('#ID-111548 Опубликовать программу с курсами', async ({ studyProgramsPage, apiHelper }) => {
    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);
    const studyProgramData = await apiHelper.s21StudyProgram.createStudyProgram();

    const programCoursesData: S21StudyProgramCourseInput = { order: 0, globalCourseId: courseData.id };
    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: [programCoursesData] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsPage.openStudyPrograms();
    await expect(studyProgramsPage.studyProgramsHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.base.filterSearchBarField.fill(studyProgramData.name);
    await expect(studyProgramsPage.programItemBlock(studyProgramData.name).getLocator).toBeVisible();
    await expect(studyProgramsPage.programItemPublishStatusBlock(studyProgramData.name).getLocator).toHaveText(publishStatus.unpublish);

    await studyProgramsPage.programItemContextMenuAction(studyProgramData.name).chooseOption('Опубликовать программу');
    await expect(studyProgramsPage.modal.publishStudyProgramHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.modal.yesPublishButton.click();
    await expect(studyProgramsPage.base.toastBlock('Учебная программа опубликована').getLocator).toBeVisible();
    await expect(studyProgramsPage.programItemPublishStatusBlock(studyProgramData.name).getLocator).toHaveText(publishStatus.publish);
  });

  test('#ID-118205 Опубликовать программу без курсов', async ({ studyProgramsPage, apiHelper }) => {
    const studyProgramData = await apiHelper.s21StudyProgram.createStudyProgram();

    await studyProgramsPage.openStudyPrograms();
    await expect(studyProgramsPage.studyProgramsHeaderBlock.getLocator).toBeVisible();

    await studyProgramsPage.base.filterSearchBarField.fill(studyProgramData.name);
    await expect(studyProgramsPage.programItemBlock(studyProgramData.name).getLocator).toBeVisible();
    await expect(studyProgramsPage.programItemPublishStatusBlock(studyProgramData.name).getLocator).toHaveText(publishStatus.unpublish);

    await studyProgramsPage.programItemContextMenuAction(studyProgramData.name).expandOptions();
    await expect(studyProgramsPage.publishProgramActionButton.getLocator).toBeHidden();
  });
});
