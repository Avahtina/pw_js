import ENV from '../../../utils/ENV';

import { StudentInit } from '../elements/student.init';
import { expect, test as base } from '../../base/fixtures/base.fixtures';

import { DashboardPage } from '../elements/page-objects/dashboard/dashboard.page';
import { ProjectsCurrentPage } from '../elements/page-objects/projects/projects.current.page';
import { ProjectsFinishedPage } from '../elements/page-objects/projects/projects.finished.page';
import { ProjectsRecommendedPage } from '../elements/page-objects/projects/projects.recommended.page';
import { ProjectsCurrentAboutPage } from '../elements/page-objects/projects/projects.current.about.page';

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
