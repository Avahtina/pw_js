import ENV from '../../../utils/ENV';

import { expect, test as base } from '../../base/fixtures/base.fixtures';
import { StudentInit } from '../../platform/elements/page-objects/student/student.init';
import { DashboardPage } from '../../platform/elements/page-objects/student/dashboard/dashboard.page';
import { ProjectsCurrentAboutPage } from '../../platform/elements/page-objects/student/projects/projects.current.about.page';
import { ProjectsCurrentPage } from '../../platform/elements/page-objects/student/projects/projects.current.page';
import { ProjectsFinishedPage } from '../../platform/elements/page-objects/student/projects/projects.finished.page';
import { ProjectsRecommendedPage } from '../../platform/elements/page-objects/student/projects/projects.recommended.page';

interface StudentFixtures {
  studentInit: StudentInit;

  dashboardPage: DashboardPage;

  projectsCurrentPage: ProjectsCurrentPage;
  projectsCurrentAboutPage: ProjectsCurrentAboutPage;

  projectsFinishedPage: ProjectsFinishedPage;
  projectsRecommendedPage: ProjectsRecommendedPage;
}

export const test = base.extend<StudentFixtures>({
  studentInit: [
    async ({ browser }, use): Promise<void> => {
      const studentInit = await StudentInit.create(browser);
      await use(studentInit);
      await studentInit.currentContext.close();
    },
    { auto: true },
  ],

  dashboardPage: async ({ studentInit }, use) => {
    await use(new DashboardPage(studentInit.page, ENV.PLATFORM_URL));
  },

  projectsCurrentAboutPage: async ({ studentInit }, use) => {
    await use(new ProjectsCurrentAboutPage(studentInit.page, ENV.PLATFORM_URL));
  },

  projectsFinishedPage: async ({ studentInit }, use) => {
    await use(new ProjectsFinishedPage(studentInit.page, ENV.PLATFORM_URL));
  },

  projectsRecommendedPage: async ({ studentInit }, use) => {
    await use(new ProjectsRecommendedPage(studentInit.page, ENV.PLATFORM_URL));
  },
});

export { expect };
