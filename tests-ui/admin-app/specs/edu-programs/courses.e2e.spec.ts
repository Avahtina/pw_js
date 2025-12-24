import { expect, test } from '../../fixtures/employee.fixtures';
import { ATTEMPT_COUNT_FORMULA, AUTH_DATA, COURSE_TYPE, DEADLINE_TYPE } from '../../../../utils/data';

import { DateEnum } from '../../../../utils/enums';
import { CommonHelper, DataHelper, PluralHelper } from '../../../../utils/helpers';
import { CourseType, DeadlineType } from '../../../../utils/graphql/generated/schema.generated';
import { CourseGoalRequest, CourseMetaRequest, TaskMetaRequest } from '../../../../tests-api/model/request';

let subjects: { id: string; name: string }[];

const toastMessage = { add: 'Курс сохранен', publish: 'Курс опубликован' };
const publishStatus = { publish: 'Опубликован', unpublish: 'Не опубликован' };

test.describe('Администратор продукта → Образовательные программы → Курсы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    subjects = await apiHelper.dictionary.getSubjects();
  });

  test('#ID-44630 Создать курс в формате «Интенсив»', async ({ coursesPage, coursesSetPage, coursesCardPage }) => {
    const projectCountLabel = PluralHelper.getProjectLabel(0);
    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);

    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const subject = DataHelper.getElementByProperty(subjects, 'id', courseModel.subjectId);

    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.createCourseButton.click();
    await expect(coursesSetPage.newCourseHeaderBlock.getLocator).toBeVisible();

    await expect.soft(coursesSetPage.createCourseButton.getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.subjectDropdown.getLocator).toHaveText(subject.name);

    await coursesSetPage.courseTypeRadioButton(courseModel.courseType).click();
    await coursesSetPage.titleField.fill(courseModel.name);
    await coursesSetPage.descriptionField.fill(courseModel.description);
    await coursesSetPage.tagsDropdown.fillAndChooseOption(courseModel.contentTags[0].tagName);
    await coursesSetPage.experienceField.fill(courseModel.experience.toString());
    await coursesSetPage.percentageOfCompletionField.fill(courseModel.percentageOfCompletion.toString());
    await coursesSetPage.attemptCountingFormulaDropdown.chooseOption(ATTEMPT_COUNT_FORMULA.MAX);
    await coursesSetPage.attemptsCountField.fill(courseModel.attemptsCount.toString());

    await coursesSetPage.createCourseButton.click();
    await expect(coursesSetPage.base.toastTitleBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseModel.name);
    await expect.soft(coursesCardPage.courseTypeHeaderBlock.getLocator).toHaveText(COURSE_TYPE[courseModel.courseType]);
    await expect.soft(coursesCardPage.noProjectsHereYetStubBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.courseNoDeadlineTypeBlock.getLocator).toBeEnabled();
    await expect.soft(coursesCardPage.notPublishInfoIconBlock.getLocator).toBeVisible();

    await coursesSetPage.breadcrumbCoursesButton.click();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseModel.name);
    await expect(coursesPage.courseItemBlock(courseModel.name).getLocator).toBeVisible();

    const courseCells = await coursesPage.courseItemValuesBlock(courseModel.name).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.unpublish);
    expect.soft(courseCells[1], 'Проверка колонки «Курс»').toEqual(courseModel.name);
    expect.soft(courseCells[2], 'Проверка колонки «Тип курса»').toEqual(COURSE_TYPE[courseModel.courseType]);
    expect.soft(courseCells[3], 'Проверка колонки «Тип дедлайна»').toEqual(DEADLINE_TYPE.NO_DEADLINE);
    expect.soft(courseCells[4], 'Проверка колонки «Количество проектов»').toEqual(projectCountLabel);
    expect.soft(courseCells[5], 'Проверка колонки «Время последнего изменения»').toContain(currentDate);
    expect.soft(courseCells[6], 'Проверка колонки «Теги»').toContain(courseModel.contentTags[0].tagName);
  });

  test('#ID-44637 Создать курс в формате «Марафон»', async ({ coursesPage, coursesSetPage, coursesCardPage }) => {
    const projectCountLabel = PluralHelper.getProjectLabel(0);
    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);

    const courseModel = new CourseMetaRequest({ courseType: CourseType.MARATHON });
    const subject = DataHelper.getElementByProperty(subjects, 'id', courseModel.subjectId);

    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.createCourseButton.click();
    await expect(coursesSetPage.newCourseHeaderBlock.getLocator).toBeVisible();

    await expect.soft(coursesSetPage.createCourseButton.getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.subjectDropdown.getLocator).toHaveText(subject.name);

    await coursesSetPage.courseTypeRadioButton(courseModel.courseType).click();
    await expect.soft(coursesSetPage.attemptsCountField.getLocator).toBeHidden();
    await expect.soft(coursesSetPage.limitedAttemptsSwitch.getLocator).toBeHidden();
    await expect.soft(coursesSetPage.attemptCountingFormulaDropdown.getLocator).toBeHidden();

    await coursesSetPage.titleField.fill(courseModel.name);
    await coursesSetPage.descriptionField.fill(courseModel.description);
    await coursesSetPage.tagsDropdown.fillAndChooseOption(courseModel.contentTags[0].tagName);
    await coursesSetPage.experienceField.fill(courseModel.experience.toString());
    await coursesSetPage.percentageOfCompletionField.fill(courseModel.percentageOfCompletion.toString());

    await coursesSetPage.createCourseButton.click();
    await expect(coursesSetPage.base.toastTitleBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseModel.name);
    await expect.soft(coursesCardPage.courseTypeHeaderBlock.getLocator).toHaveText(COURSE_TYPE[courseModel.courseType]);
    await expect.soft(coursesCardPage.noProjectsHereYetStubBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.courseNoDeadlineTypeBlock.getLocator).toBeEnabled();
    await expect.soft(coursesCardPage.notPublishInfoIconBlock.getLocator).toBeVisible();

    await coursesSetPage.breadcrumbCoursesButton.click();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseModel.name);
    await expect(coursesPage.courseItemBlock(courseModel.name).getLocator).toBeVisible();

    const courseCells = await coursesPage.courseItemValuesBlock(courseModel.name).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.unpublish);
    expect.soft(courseCells[1], 'Проверка колонки «Курс»').toEqual(courseModel.name);
    expect.soft(courseCells[2], 'Проверка колонки «Тип курса»').toEqual(COURSE_TYPE[courseModel.courseType]);
    expect.soft(courseCells[3], 'Проверка колонки «Тип дедлайна»').toEqual(DEADLINE_TYPE.NO_DEADLINE);
    expect.soft(courseCells[4], 'Проверка колонки «Количество проектов»').toEqual(projectCountLabel);
    expect.soft(courseCells[5], 'Проверка колонки «Время последнего изменения»').toContain(currentDate);
    expect.soft(courseCells[6], 'Проверка колонки «Теги»').toContain(courseModel.contentTags[0].tagName);
  });

  test('#ID-44641 Создать курс в формате «Модульный проект»', async ({ coursesPage, coursesSetPage, coursesCardPage }) => {
    const projectCountLabel = PluralHelper.getProjectLabel(0);
    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);

    const courseModel = new CourseMetaRequest({ courseType: CourseType.MODULE_PROJECT });
    const subject = DataHelper.getElementByProperty(subjects, 'id', courseModel.subjectId);

    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.createCourseButton.click();
    await expect(coursesSetPage.newCourseHeaderBlock.getLocator).toBeVisible();

    await expect.soft(coursesSetPage.createCourseButton.getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.subjectDropdown.getLocator).toHaveText(subject.name);

    await coursesSetPage.courseTypeRadioButton(courseModel.courseType).click();
    await coursesSetPage.titleField.fill(courseModel.name);
    await coursesSetPage.descriptionField.fill(courseModel.description);
    await coursesSetPage.tagsDropdown.fillAndChooseOption(courseModel.contentTags[0].tagName);
    await coursesSetPage.experienceField.fill(courseModel.experience.toString());
    await coursesSetPage.percentageOfCompletionField.fill(courseModel.percentageOfCompletion.toString());
    await coursesSetPage.attemptCountingFormulaDropdown.chooseOption(ATTEMPT_COUNT_FORMULA.MAX);

    await coursesSetPage.limitedAttemptsSwitch.click();
    await expect(coursesSetPage.attemptsCountField.getLocator).toBeHidden();

    await coursesSetPage.createCourseButton.click();
    await expect(coursesSetPage.base.toastTitleBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseModel.name);
    await expect.soft(coursesCardPage.courseTypeHeaderBlock.getLocator).toHaveText(COURSE_TYPE[courseModel.courseType]);
    await expect.soft(coursesCardPage.noProjectsHereYetStubBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.courseNoDeadlineTypeBlock.getLocator).toBeDisabled();
    await expect.soft(coursesCardPage.notPublishInfoIconBlock.getLocator).toBeVisible();

    await coursesSetPage.breadcrumbCoursesButton.click();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseModel.name);
    await expect(coursesPage.courseItemBlock(courseModel.name).getLocator).toBeVisible();

    const courseCells = await coursesPage.courseItemValuesBlock(courseModel.name).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.unpublish);
    expect.soft(courseCells[1], 'Проверка колонки «Курс»').toEqual(courseModel.name);
    expect.soft(courseCells[2], 'Проверка колонки «Тип курса»').toEqual(COURSE_TYPE[courseModel.courseType]);
    expect.soft(courseCells[3], 'Проверка колонки «Тип дедлайна»').toEqual(DEADLINE_TYPE.NO_DEADLINE);
    expect.soft(courseCells[4], 'Проверка колонки «Количество проектов»').toEqual(projectCountLabel);
    expect.soft(courseCells[5], 'Проверка колонки «Время последнего изменения»').toContain(currentDate);
    expect.soft(courseCells[6], 'Проверка колонки «Теги»').toContain(courseModel.contentTags[0].tagName);
  });

  test('#ID-44631 Создать курс в формате «Самостоятельные проекты»', async ({ coursesPage, coursesSetPage, coursesCardPage }) => {
    const projectCountLabel = PluralHelper.getProjectLabel(0);
    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);

    const courseModel = new CourseMetaRequest({ courseType: CourseType.SEPARATE_PROJECTS });
    const subject = DataHelper.getElementByProperty(subjects, 'id', courseModel.subjectId);

    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.createCourseButton.click();
    await expect(coursesSetPage.newCourseHeaderBlock.getLocator).toBeVisible();

    await expect.soft(coursesSetPage.createCourseButton.getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.subjectDropdown.getLocator).toHaveText(subject.name);

    await coursesSetPage.courseTypeRadioButton(courseModel.courseType).click();
    await expect.soft(coursesSetPage.experienceField.getLocator).toBeHidden();
    await expect.soft(coursesSetPage.percentageOfCompletionField.getLocator).toBeHidden();
    await expect.soft(coursesSetPage.attemptCountingFormulaDropdown.getLocator).toBeHidden();
    await expect.soft(coursesSetPage.limitedAttemptsSwitch.getLocator).toBeHidden();
    await expect.soft(coursesSetPage.attemptsCountField.getLocator).toBeHidden();

    await coursesSetPage.titleField.fill(courseModel.name);
    await coursesSetPage.descriptionField.fill(courseModel.description);
    await coursesSetPage.tagsDropdown.fillAndChooseOption(courseModel.contentTags[0].tagName);

    await coursesSetPage.createCourseButton.click();
    await expect(coursesSetPage.base.toastTitleBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseModel.name);
    await expect.soft(coursesCardPage.courseTypeHeaderBlock.getLocator).toHaveText(COURSE_TYPE[courseModel.courseType]);
    await expect.soft(coursesCardPage.noProjectsHereYetStubBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.courseNoDeadlineTypeBlock.getLocator).toBeEnabled();
    await expect.soft(coursesCardPage.notPublishInfoIconBlock.getLocator).toBeVisible();

    await coursesSetPage.breadcrumbCoursesButton.click();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseModel.name);
    await expect(coursesPage.courseItemBlock(courseModel.name).getLocator).toBeVisible();

    const courseCells = await coursesPage.courseItemValuesBlock(courseModel.name).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.unpublish);
    expect.soft(courseCells[1], 'Проверка колонки «Курс»').toEqual(courseModel.name);
    expect.soft(courseCells[2], 'Проверка колонки «Тип курса»').toEqual(COURSE_TYPE[courseModel.courseType]);
    expect.soft(courseCells[3], 'Проверка колонки «Тип дедлайна»').toEqual(DEADLINE_TYPE.NO_DEADLINE);
    expect.soft(courseCells[4], 'Проверка колонки «Количество проектов»').toEqual(projectCountLabel);
    expect.soft(courseCells[5], 'Проверка колонки «Время последнего изменения»').toContain(currentDate);
    expect.soft(courseCells[6], 'Проверка колонки «Теги»').toContain(courseModel.contentTags[0].tagName);
  });

  test('#ID-118173 Опубликовать курс без проектов', async ({ coursesPage, apiHelper }) => {
    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseModel.name);
    await expect(coursesPage.courseItemBlock(courseModel.name).getLocator).toBeVisible();

    await coursesPage.courseItemContextMenuAction(courseModel.name).chooseOption('Опубликовать');
    await expect(coursesPage.base.toastTitleBlock('Курс не опубликован').getLocator).toBeVisible();
    await expect(coursesPage.base.toastMessageBlock('Невозможно сохранить курс без проектов.').getLocator).toBeVisible();

    const courseCells = await coursesPage.courseItemValuesBlock(courseModel.name).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.unpublish);
  });

  test('#ID-44597 Опубликовать курс с проектами', async ({ coursesPage, apiHelper }) => {
    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.COURSE, [courseGoalModel]);

    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseModel.name);
    await expect(coursesPage.courseItemBlock(courseModel.name).getLocator).toBeVisible();

    await coursesPage.courseItemContextMenuAction(courseModel.name).chooseOption('Опубликовать');
    await expect(coursesPage.base.toastTitleBlock(toastMessage.publish).getLocator).toBeVisible();

    const courseCells = await coursesPage.courseItemValuesBlock(courseModel.name).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.publish);
  });

  test('#ID-44603 Отфильтровать курсы', async ({ coursesPage, apiHelper }) => {
    const courseModel1 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData1 = await apiHelper.systemAdmin.saveCourseMeta(courseModel1);

    const courseModel2 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData2 = await apiHelper.systemAdmin.saveCourseMeta(courseModel2);

    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseData1.title);
    await expect(coursesPage.courseItemBlock(courseData1.title).getLocator).toBeVisible();
    await expect(coursesPage.courseItemBlock(courseData2.title).getLocator).toBeHidden();

    await coursesPage.base.filterAdditionalButton.click();
    await expect(coursesPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await coursesPage.courseFilterDropdown('Статус публикации').chooseOption(publishStatus.unpublish);
    await expect(coursesPage.courseItemBlock(courseData1.title).getLocator).toBeVisible();

    await coursesPage.courseFilterDropdown('Тип курса').chooseOption(COURSE_TYPE[courseModel1.courseType]);
    await expect(coursesPage.courseItemBlock(courseData1.title).getLocator).toBeVisible();

    await coursesPage.courseFilterDropdown('Тип дедлайна').chooseOption(DEADLINE_TYPE.NO_DEADLINE);
    await expect(coursesPage.courseItemBlock(courseData1.title).getLocator).toBeVisible();

    await coursesPage.courseFilterDropdown('Теги').findAndChooseOption(courseModel1.contentTags[0].tagName);
    await expect(coursesPage.courseItemBlock(courseData1.title).getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseData2.title);
    await expect(coursesPage.base.emptyResultBlock.getLocator).toBeVisible();
    await expect(coursesPage.base.filterActiveIconBlock.getLocator).toBeVisible();

    await coursesPage.base.filterResetButton.click();
    await expect(coursesPage.base.filterActiveIconBlock.getLocator).toBeHidden();

    await coursesPage.base.filterSearchBarField.fill(courseData2.title);
    await expect(coursesPage.courseItemBlock(courseData2.title).getLocator).toBeVisible();
  });

  test('#ID-118174 Отредактировать курс', async ({ coursesPage, coursesCardPage, coursesSetPage, apiHelper }) => {
    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const newCourseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.COURSE, [courseGoalModel]);

    const projectCountLabel = PluralHelper.getProjectLabel(1);
    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);
    const subject = DataHelper.getElementByProperty(subjects, 'id', courseModel.subjectId);

    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(courseModel.name);
    await expect(coursesPage.courseItemBlock(courseModel.name).getLocator).toBeVisible();

    await coursesPage.courseItemContextMenuAction(courseModel.name).chooseOption('Редактировать');
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseModel.name);
    await expect(coursesCardPage.courseTypeHeaderBlock.getLocator).toHaveText(COURSE_TYPE[courseModel.courseType]);

    await coursesCardPage.contextMenuActionButton.chooseOption('Настройки глобального курса');
    await expect(coursesSetPage.base.pageHeaderBlock(courseData.title).getLocator).toBeVisible();

    await expect.soft(coursesSetPage.saveCourseButton.getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.subjectDropdown.getLocator).toHaveText(subject.name);

    await expect.soft(coursesSetPage.courseTypeRadioButton(CourseType.INTENSIVE).getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.courseTypeRadioButton(CourseType.MARATHON).getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.courseTypeRadioButton(CourseType.MODULE_PROJECT).getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.courseTypeRadioButton(CourseType.SEPARATE_PROJECTS).getLocator).toBeDisabled();

    await expect.soft(coursesSetPage.projectsInCourseCountBlock.getLocator).toHaveText(projectCountLabel);
    await expect.soft(coursesSetPage.projectsInCourseErrorTextBlock.getLocator).toHaveText('Курс не опубликован');

    await coursesSetPage.titleField.fill(newCourseModel.name);
    await coursesSetPage.descriptionField.fill(newCourseModel.description);
    await coursesSetPage.tagsDropdown.fillAndChooseOption(newCourseModel.contentTags[0].tagName);
    await coursesSetPage.experienceField.fill(newCourseModel.experience.toString());
    await coursesSetPage.percentageOfCompletionField.fill(newCourseModel.percentageOfCompletion.toString());
    await coursesSetPage.attemptCountingFormulaDropdown.chooseOption(ATTEMPT_COUNT_FORMULA.LAST);
    await coursesSetPage.attemptsCountField.fill(newCourseModel.attemptsCount.toString());

    await coursesSetPage.saveCourseButton.click();
    await expect(coursesSetPage.base.toastTitleBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(coursesSetPage.base.pageHeaderBlock(newCourseModel.name).getLocator).toBeVisible();

    await coursesSetPage.breadcrumbCoursesButton.click();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(newCourseModel.name);
    await expect(coursesPage.courseItemBlock(newCourseModel.name).getLocator).toBeVisible();

    const courseCells = await coursesPage.courseItemValuesBlock(newCourseModel.name).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual(publishStatus.unpublish);
    expect.soft(courseCells[1], 'Проверка колонки «Курс»').toEqual(newCourseModel.name);
    expect.soft(courseCells[2], 'Проверка колонки «Тип курса»').toEqual(COURSE_TYPE.INTENSIVE);
    expect.soft(courseCells[3], 'Проверка колонки «Тип дедлайна»').toEqual(DEADLINE_TYPE.COURSE);
    expect.soft(courseCells[4], 'Проверка колонки «Количество проектов»').toEqual(projectCountLabel);
    expect.soft(courseCells[5], 'Проверка колонки «Время последнего изменения»').toContain(currentDate);
    expect.soft(courseCells[6], 'Проверка колонки «Теги»').toContain(newCourseModel.contentTags[0].tagName);
  });
});
