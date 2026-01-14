import ENV from '../../../utils/ENV';
import { expect, test as base } from '../../base/fixtures/base.fixtures';

import { ApiHelper } from '../../../utils/helpers';
import { EmployeeInit } from '../elements/employee.init';

import { AuthPage } from '../../auth-app/elements/page-objects/auth/auth.page';
import { CampusesPage } from '../elements/page-objects/campus/campuses/campuses.page';
import { CampusesSetPage } from '../elements/page-objects/campus/campuses/campuses.set.page';
import { CoursesPage } from '../elements/page-objects/edu-programs/plan-courses/courses.page';
import { CoursesSetPage } from '../elements/page-objects/edu-programs/plan-courses/courses.set.page';
import { CoursesCardPage } from '../elements/page-objects/edu-programs/plan-courses/courses.card.page';
import { CoursesConfiguratorPage } from '../elements/page-objects/edu-programs/plan-courses/courses.configurator.page';
import { DeadlinesManagementPage } from '../elements/page-objects/edu-activities/deadlines-management/deadlines-management.page';
import { StudyProgramsPage } from '../elements/page-objects/edu-programs/study-programs/study-programs.page';
import { StudyProgramsCardPage } from '../elements/page-objects/edu-programs/study-programs/study-programs.card.page';
import { ProjectsPage } from '../elements/page-objects/materials/projects/projects.page';
import { ProjectsSetExamsPage } from '../elements/page-objects/materials/projects/projects.set.exams.page';
import { ProjectsSetGenericPage } from '../elements/page-objects/materials/projects/projects.set.generic.page';
import { ProjectsSetGroupPage } from '../elements/page-objects/materials/projects/projects.set.group.page';
import { ProjectsSetIndividualPage } from '../elements/page-objects/materials/projects/projects.set.individual.page';
import { ProjectsSetInternshipPage } from '../elements/page-objects/materials/projects/projects.set.internship.page';

interface EmployeeFixtures {
  authPage: AuthPage;
  apiHelper: ApiHelper;
  employeeInit: EmployeeInit;

  campusesPage: CampusesPage;
  campusesSetPage: CampusesSetPage;

  coursesPage: CoursesPage;
  coursesSetPage: CoursesSetPage;
  coursesCardPage: CoursesCardPage;
  coursesConfiguratorPage: CoursesConfiguratorPage;

  projectsPage: ProjectsPage;
  projectsSetExamsPage: ProjectsSetExamsPage;
  projectsSetGroupPage: ProjectsSetGroupPage;
  projectsSetGenericPage: ProjectsSetGenericPage;
  projectsSetIndividualPage: ProjectsSetIndividualPage;
  projectsSetInternshipPage: ProjectsSetInternshipPage;

  studyProgramsPage: StudyProgramsPage;
  studyProgramsCardPage: StudyProgramsCardPage;
  deadlinesManagementPage: DeadlinesManagementPage;
}

export const test = base.extend<EmployeeFixtures>({
  employeeInit: [
    async ({ browser }, use): Promise<void> => {
      const employeeInit = await EmployeeInit.create(browser);
      await use(employeeInit);
      await employeeInit.currentContext.close();
    },
    { auto: true },
  ],

  authPage: async ({ employeeInit }, use) => {
    await use(new AuthPage(employeeInit.page, employeeInit.browserContext, ENV.PLATFORM_URL));
  },

  campusesPage: async ({ employeeInit }, use) => {
    await use(new CampusesPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  campusesSetPage: async ({ employeeInit }, use) => {
    await use(new CampusesSetPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  coursesPage: async ({ employeeInit }, use) => {
    await use(new CoursesPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  coursesSetPage: async ({ employeeInit }, use) => {
    await use(new CoursesSetPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  coursesCardPage: async ({ employeeInit }, use) => {
    await use(new CoursesCardPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  coursesConfiguratorPage: async ({ employeeInit }, use) => {
    await use(new CoursesConfiguratorPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsPage: async ({ employeeInit }, use) => {
    await use(new ProjectsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsSetExamsPage: async ({ employeeInit }, use) => {
    await use(new ProjectsSetExamsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsSetGroupPage: async ({ employeeInit }, use) => {
    await use(new ProjectsSetGroupPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsSetGenericPage: async ({ employeeInit }, use) => {
    await use(new ProjectsSetGenericPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsSetIndividualPage: async ({ employeeInit }, use) => {
    await use(new ProjectsSetIndividualPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsSetInternshipPage: async ({ employeeInit }, use) => {
    await use(new ProjectsSetInternshipPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  studyProgramsPage: async ({ employeeInit }, use) => {
    await use(new StudyProgramsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  studyProgramsCardPage: async ({ employeeInit }, use) => {
    await use(new StudyProgramsCardPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  deadlinesManagementPage: async ({ employeeInit }, use) => {
    await use(new DeadlinesManagementPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  apiHelper: async ({ employeeInit }, use) => {
    await use(new ApiHelper(employeeInit.apiContextContainer, ENV.PLATFORM_URL));
  },
});

export { expect };
