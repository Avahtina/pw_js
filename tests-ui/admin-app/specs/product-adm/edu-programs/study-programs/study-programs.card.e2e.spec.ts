import { AUTH_DATA, COURSE_TYPE } from '../../../../../../utils/data';
import { expect, test } from '../../../../fixtures/employee.fixtures';

import { GeneratorHelper, PluralHelper } from '../../../../../../utils/helpers';
import { CourseType, DeadlineType, S21StudyProgramCourseInput } from '../../../../../../utils/graphql/generated/schema.generated';
import { CourseGoalRequest, CourseMetaRequest, StudyProgramRequest, TaskMetaRequest } from '../../../../../../tests-api/model/request';

let studyProgramData: { id: string; name: string };

const toastMessage = { add: 'Учебная программа сохранена', publish: 'Учебная программа опубликована' };
const courseCountLabel = (count: number): string => PluralHelper.getCourseLabel(count);

test.describe('Администратор продукта → Образовательные программы → Учебные программы → Страница программы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    studyProgramData = await apiHelper.s21StudyProgram.createStudyProgram();
  });

  test('#ID-111505 Опубликовать программу с курсами', async ({ studyProgramsCardPage, apiHelper }) => {
    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    const programCoursesData: S21StudyProgramCourseInput = { order: 0, globalCourseId: courseData.id };
    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: [programCoursesData] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect(studyProgramsCardPage.publishStatusInfoBlock.getLocator).toHaveText('Программа не опубликована');

    await studyProgramsCardPage.contextMenuActionButton.chooseOption('Опубликовать');
    await expect(studyProgramsCardPage.modal.publishStudyProgramHeaderBlock.getLocator).toBeVisible();

    await studyProgramsCardPage.modal.yesPublishButton.click();
    await expect(studyProgramsCardPage.base.toastBlock(toastMessage.publish).getLocator).toBeVisible();
    await expect(studyProgramsCardPage.publishStatusInfoBlock.getLocator).toHaveText('Программа опубликована');
  });

  test('#ID-111508 Опубликовать программу без курсов', async ({ studyProgramsCardPage }) => {
    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect(studyProgramsCardPage.publishStatusInfoBlock.getLocator).toHaveText('Программа не опубликована');

    await studyProgramsCardPage.contextMenuActionButton.expandOptions();
    await expect(studyProgramsCardPage.publishOptionDisabledButton.getLocator).toBeVisible();
  });

  test('#ID-44719 Изменить порядок курсов', async ({ studyProgramsCardPage, apiHelper }) => {
    const courseModel1 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData1 = await apiHelper.systemAdmin.saveCourseMeta(courseModel1);

    const courseModel2 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData2 = await apiHelper.systemAdmin.saveCourseMeta(courseModel2);

    const studyProgramModels = [courseData1.id, courseData2.id].map((id, i) => ({ globalCourseId: id, order: i }));
    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: studyProgramModels });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect(studyProgramsCardPage.courseItemOrderBlock(courseData1.title).getLocator).toHaveText('1');
    await expect(studyProgramsCardPage.courseItemOrderBlock(courseData2.title).getLocator).toHaveText('2');

    const target = studyProgramsCardPage.courseItemDragAndDropIconButton(courseData2.title);
    await studyProgramsCardPage.courseItemDragAndDropIconButton(courseData1.title).dragTo(target);

    await studyProgramsCardPage.base.saveButton.click();
    await expect(studyProgramsCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(studyProgramsCardPage.courseItemOrderBlock(courseData1.title).getLocator).toHaveText('2');
    await expect(studyProgramsCardPage.courseItemOrderBlock(courseData2.title).getLocator).toHaveText('1');
  });

  test('#ID-111553 Удалить курс', async ({ studyProgramsCardPage, apiHelper }) => {
    const courseModel1 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData1 = await apiHelper.systemAdmin.saveCourseMeta(courseModel1);

    const courseModel2 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData2 = await apiHelper.systemAdmin.saveCourseMeta(courseModel2);

    const studyProgramModels = [courseData1.id, courseData2.id].map((id, i) => ({ globalCourseId: id, order: i }));
    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: studyProgramModels });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect.soft(studyProgramsCardPage.cursesCounterInfoBlock.getLocator).toHaveText(courseCountLabel(2));
    await expect.soft(studyProgramsCardPage.base.saveButton.getLocator).toBeDisabled();

    await studyProgramsCardPage.courseItemDeleteIconButton(courseData1.title).click();
    await expect(studyProgramsCardPage.modal.deleteStudyProgramHeaderBlock(courseData1.title).getLocator).toBeVisible();

    await studyProgramsCardPage.modal.yesDeleteButton.click();
    await expect(studyProgramsCardPage.courseItemBlock(courseData1.title).getLocator).toBeHidden();
    await expect(studyProgramsCardPage.courseItemBlock(courseData2.title).getLocator).toBeVisible();

    await studyProgramsCardPage.base.saveButton.click();
    await expect(studyProgramsCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.cursesCounterInfoBlock.getLocator).toHaveText(courseCountLabel(1));
    await expect.soft(studyProgramsCardPage.base.saveButton.getLocator).toBeDisabled();
  });

  test('#ID-111495 Отображение программы без курсов', async ({ studyProgramsCardPage, apiHelper }) => {
    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: [] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.noCoursesHereYetStubTitleBlock.getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect.soft(studyProgramsCardPage.cursesCounterInfoBlock.getLocator).toHaveText(courseCountLabel(0));

    await studyProgramsCardPage.noCoursesHereYetStubSubtitleBlock.click();
    await expect(studyProgramsCardPage.addCourseDrawer.addCoursesInProgramHeaderBlock.getLocator).toBeVisible();
  });

  test('#ID-118203 Добавить курс в программу', async ({ studyProgramsCardPage, apiHelper }) => {
    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData.id, [courseGoalModel]);

    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: [] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect.soft(studyProgramsCardPage.cursesCounterInfoBlock.getLocator).toHaveText(courseCountLabel(0));
    await expect.soft(studyProgramsCardPage.base.saveButton.getLocator).toBeDisabled();

    await studyProgramsCardPage.addCourseButton.click();
    await expect(studyProgramsCardPage.addCourseDrawer.addCoursesInProgramHeaderBlock.getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.addCourseDrawer.addButton.getLocator).toBeDisabled();

    await studyProgramsCardPage.addCourseDrawer.searchCourseFilterFiled.fill(courseData.title);
    await expect(studyProgramsCardPage.addCourseDrawer.courseListItemBlock(courseData.title).getLocator).toBeVisible();

    await studyProgramsCardPage.addCourseDrawer.courseListItemCheckbox(courseData.title).click();
    await expect(studyProgramsCardPage.addCourseDrawer.checkForDuplicatesButton.getLocator).toBeEnabled();

    await studyProgramsCardPage.addCourseDrawer.checkForDuplicatesButton.click();
    await expect(studyProgramsCardPage.addCourseDrawer.addButton.getLocator).toBeEnabled();

    await studyProgramsCardPage.addCourseDrawer.addButton.click();
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect.soft(studyProgramsCardPage.courseItemBlock(courseData.title).getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.base.saveButton.getLocator).toBeEnabled();

    await studyProgramsCardPage.base.saveButton.click();
    await expect(studyProgramsCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.cursesCounterInfoBlock.getLocator).toHaveText(courseCountLabel(1));
  });

  test('#ID-118204 Добавить не опубликованный курс в программу', async ({ studyProgramsCardPage, apiHelper }) => {
    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: [] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect.soft(studyProgramsCardPage.cursesCounterInfoBlock.getLocator).toHaveText(courseCountLabel(0));
    await expect.soft(studyProgramsCardPage.base.saveButton.getLocator).toBeDisabled();

    await studyProgramsCardPage.addCourseButton.click();
    await expect(studyProgramsCardPage.addCourseDrawer.addCoursesInProgramHeaderBlock.getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.addCourseDrawer.addButton.getLocator).toBeDisabled();

    await studyProgramsCardPage.addCourseDrawer.searchCourseFilterFiled.fill(courseData.title);
    await expect(studyProgramsCardPage.addCourseDrawer.courseListItemNotPublishBlock(courseData.title).getLocator).toBeVisible();
    await expect(studyProgramsCardPage.addCourseDrawer.courseListItemCheckbox(courseData.title).getLocator).toBeHidden();
  });

  test('#ID-111499 Отфильтровать записи в форме «Добавление курсов в программу»', async ({ studyProgramsCardPage, apiHelper }) => {
    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData.id, [courseGoalModel]);

    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: [] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);

    await studyProgramsCardPage.addCourseButton.click();
    await expect(studyProgramsCardPage.addCourseDrawer.addCoursesInProgramHeaderBlock.getLocator).toBeVisible();

    await studyProgramsCardPage.addCourseDrawer.searchCourseFilterFiled.fill(courseModel.name);
    await expect(studyProgramsCardPage.addCourseDrawer.courseListItemBlock(courseModel.name).getLocator).toBeVisible();

    await studyProgramsCardPage.addCourseDrawer.tagsFilterDropdown.findAndChooseOption(courseModel.contentTags[0].tagName);
    await expect(studyProgramsCardPage.addCourseDrawer.courseListItemBlock(courseModel.name).getLocator).toBeVisible();

    await studyProgramsCardPage.addCourseDrawer.courseTypeFilterDropdown.chooseOption(COURSE_TYPE[courseModel.courseType]);
    await expect(studyProgramsCardPage.addCourseDrawer.courseListItemBlock(courseModel.name).getLocator).toBeVisible();

    await studyProgramsCardPage.addCourseDrawer.searchCourseFilterFiled.fill(GeneratorHelper.productName());
    await expect(studyProgramsCardPage.addCourseDrawer.notFoundFilterStubBlock.getLocator).toBeVisible();
  });

  test('#ID-118303 Добавить дубликат проектов в курсах учебной программы', async ({ studyProgramsCardPage, apiHelper }) => {
    const modalHeader = 'Найдены повторяющиеся задания';
    const modalText = 'При сохранении учебной программы были обнаружены задания, которые повторяются. Перед публикацией необходимо убрать повторы.';

    const courseModel1 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData1 = await apiHelper.systemAdmin.saveCourseMeta(courseModel1);
    const studyProgramData1 = await apiHelper.s21StudyProgram.createStudyProgram();

    const programCoursesData1: S21StudyProgramCourseInput = { order: 0, globalCourseId: courseData1.id };
    const studyProgramModel1 = new StudyProgramRequest({ studyProgramId: studyProgramData1.id, studyProgramCourses: [programCoursesData1] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel1);

    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseModel2 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData2 = await apiHelper.systemAdmin.saveCourseMeta(courseModel2);

    const tooltipWarningMessage = `Задание ${projectData.title} повторяется в нескольких курсах`;
    const toastWarningMessage = `Задание - ${projectData.title} встречается в курсах`;

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData1.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData1.id, [courseGoalModel]);

    const courseGoalModel2 = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData2.id, DeadlineType.NO_DEADLINE, [courseGoalModel2]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData2.id, [courseGoalModel2]);

    const studyProgramModel = new StudyProgramRequest({ studyProgramId: studyProgramData.id, studyProgramCourses: [programCoursesData1] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await studyProgramsCardPage.openStudyProgramCard(studyProgramData.id);
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect.soft(studyProgramsCardPage.cursesCounterInfoBlock.getLocator).toHaveText(courseCountLabel(1));
    await expect.soft(studyProgramsCardPage.base.saveButton.getLocator).toBeDisabled();

    await studyProgramsCardPage.addCourseButton.click();
    await expect(studyProgramsCardPage.addCourseDrawer.addCoursesInProgramHeaderBlock.getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.addCourseDrawer.addButton.getLocator).toBeDisabled();

    await studyProgramsCardPage.addCourseDrawer.searchCourseFilterFiled.fill(courseData2.title);
    await expect(studyProgramsCardPage.addCourseDrawer.courseListItemBlock(courseData2.title).getLocator).toBeVisible();

    await studyProgramsCardPage.addCourseDrawer.courseListItemCheckbox(courseData2.title).click();
    await expect(studyProgramsCardPage.addCourseDrawer.checkForDuplicatesButton.getLocator).toBeEnabled();

    await studyProgramsCardPage.addCourseDrawer.checkForDuplicatesButton.click();
    await expect(studyProgramsCardPage.addCourseDrawer.addButton.getLocator).toBeEnabled();

    await studyProgramsCardPage.addCourseDrawer.courseListItemWarningBlock(courseData2.title).setFocus();
    await expect(studyProgramsCardPage.addCourseDrawer.courseListTooltipBlock.getLocator).toContainText(tooltipWarningMessage);

    await studyProgramsCardPage.addCourseDrawer.addButton.click();
    await expect(studyProgramsCardPage.projectNameHeaderBlock.getLocator).toHaveText(studyProgramData.name);
    await expect.soft(studyProgramsCardPage.courseItemBlock(courseData1.title).getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.courseItemBlock(courseData2.title).getLocator).toBeVisible();
    await expect.soft(studyProgramsCardPage.base.saveButton.getLocator).toBeEnabled();

    await studyProgramsCardPage.base.saveButton.click();
    await expect(studyProgramsCardPage.modal.headerBlock(modalHeader).getLocator).toBeVisible();
    await expect(studyProgramsCardPage.modal.textBlock(modalText).getLocator).toBeVisible();

    await studyProgramsCardPage.modal.closeButton.click();
    await expect(studyProgramsCardPage.base.toastBlock(toastWarningMessage).getLocator).toBeVisible();

    await studyProgramsCardPage.courseItemWarningBlock(courseData1.title).setFocus();
    await expect(studyProgramsCardPage.courseItemTooltipBlock.getLocator).toContainText(tooltipWarningMessage);

    await studyProgramsCardPage.contextMenuActionButton.expandOptions();
    await expect(studyProgramsCardPage.publishOptionDisabledButton.getLocator).toBeVisible();
  });
});
