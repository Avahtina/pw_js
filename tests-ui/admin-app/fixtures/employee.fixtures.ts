import ENV from '../../../utils/ENV';
import { expect, test as base } from '../../base/fixtures/base.fixtures';

import { ApiHelper } from '@utils/helpers';
import { EmployeeInit } from '../elements/employee.init';

import { AuthPage } from '@ui/auth-app/elements/page-objects/auth/auth.page';
import { AwardsPage } from '@ui/admin-app/elements/page-objects/gamification/awards/awards.page';
import { CampusesPage } from '../elements/page-objects/campus/campuses/campuses.page';
import { CampusesSetPage } from '../elements/page-objects/campus/campuses/campuses.set.page';
import { CoursesPage } from '../elements/page-objects/edu-programs/plan-courses/courses.page';
import { CoursesSetPage } from '../elements/page-objects/edu-programs/plan-courses/courses.set.page';
import { CoursesCardPage } from '../elements/page-objects/edu-programs/plan-courses/courses.card.page';
import { CoursesConfiguratorPage } from '../elements/page-objects/edu-programs/plan-courses/courses.configurator.page';
import { DeadlinesPage } from '../elements/page-objects/edu-activities/deadlines/deadlines.page';
import { DeadlinesManagementPage } from '../elements/page-objects/edu-activities/deadlines-management/deadlines-management.page';
import { ShiftDaysPage } from '../elements/page-objects/edu-activities/shift-days/shift-days.page';
import { StudyProgramsPage } from '../elements/page-objects/edu-programs/study-programs/study-programs.page';
import { StudyProgramsCardPage } from '../elements/page-objects/edu-programs/study-programs/study-programs.card.page';
import { ProfilePage } from '../elements/page-objects/profile/profile.page';
import { ProjectsPage } from '../elements/page-objects/materials/projects/projects.page';
import { ProjectsExamsPage } from '../elements/page-objects/materials/projects/projects.exams.page';
import { ProjectsModulesGenericPage } from '../elements/page-objects/materials/projects/projects.modules.generic.page';
import { ProjectsModulesGroupPage } from '../elements/page-objects/materials/projects/projects.modules.group.page';
import { ProjectsModulesIndividualPage } from '../elements/page-objects/materials/projects/projects.modules.individual.page';
import { ProjectsModulesInternshipPage } from '../elements/page-objects/materials/projects/projects.modules.internship.page';
import { ProjectConfiguratorPage } from '../elements/page-objects/edu-programs/plan-courses/project.configurator.page';
import { TasksPage } from '../elements/page-objects/materials/tasks/tasks.page';
import { TasksSetPage } from '../elements/page-objects/materials/tasks/tasks.set.page';
import { TasksPreviewPage } from '../elements/page-objects/materials/tasks/tasks.preview.page';
import { TasksSettingsPage } from '../elements/page-objects/materials/tasks/tasks.settings.page';
import { TasksChecklistPage } from '../elements/page-objects/materials/tasks/tasks.checklist.page';
import { TasksChecklistPreviewPage } from '../elements/page-objects/materials/tasks/tasks.checklist-preview.page';
import { BadgesPage } from '../elements/page-objects/gamification/badges/badges.page';
import { BadgesSetPage } from '../elements/page-objects/gamification/badges/badges.set.page';
import { TribesSetPage } from '../elements/page-objects/gamification/tribes/tribes.set.page';
import { TribesPage } from '../elements/page-objects/gamification/tribes/tribes.page';
import { TournamentsPage } from '@ui/admin-app/elements/page-objects/gamification/tournaments/tournaments.page';
import { TournamentsSetPage } from '@ui/admin-app/elements/page-objects/gamification/tournaments/tournaments.set.page';
import { TournamentsCardPage } from '@ui/admin-app/elements/page-objects/gamification/tournaments/tournaments.card.page';
import { TournamentsCardEditPointsPage } from '@ui/admin-app/elements/page-objects/gamification/tournaments/tournaments.card.edit-points.page';

interface EmployeeFixtures {
  authPage: AuthPage;
  apiHelper: ApiHelper;
  employeeInit: EmployeeInit;

  awardsPage: AwardsPage;
  campusesPage: CampusesPage;
  campusesSetPage: CampusesSetPage;
  coursesPage: CoursesPage;
  coursesSetPage: CoursesSetPage;
  coursesCardPage: CoursesCardPage;
  coursesConfiguratorPage: CoursesConfiguratorPage;

  badgesPage: BadgesPage;
  badgesSetPage: BadgesSetPage;
  tribesPage: TribesPage;
  tribesSetPage: TribesSetPage;

  profilePage: ProfilePage;

  projectCourseCfgPage: ProjectConfiguratorPage;
  projectsPage: ProjectsPage;
  projectsExamsPage: ProjectsExamsPage;
  projectsModulesGroupPage: ProjectsModulesGroupPage;
  projectsModulesGenericPage: ProjectsModulesGenericPage;
  projectsModulesIndividualPage: ProjectsModulesIndividualPage;
  projectsModulesInternshipPage: ProjectsModulesInternshipPage;

  shiftDaysPage: ShiftDaysPage;
  studyProgramsPage: StudyProgramsPage;
  studyProgramsCardPage: StudyProgramsCardPage;

  tasksPage: TasksPage;
  tasksSetPage: TasksSetPage;
  tasksPreviewPage: TasksPreviewPage;
  tasksSettingsPage: TasksSettingsPage;
  tasksChecklistPage: TasksChecklistPage;
  tasksChecklistPreviewPage: TasksChecklistPreviewPage;

  tournamentsPage: TournamentsPage;
  tournamentsSetPage: TournamentsSetPage;
  tournamentsCardPage: TournamentsCardPage;
  tournamentsCardEditPointsPage: TournamentsCardEditPointsPage;

  deadlinesPage: DeadlinesPage;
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

  awardsPage: async ({ employeeInit }, use) => {
    await use(new AwardsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  badgesPage: async ({ employeeInit }, use) => {
    await use(new BadgesPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  badgesSetPage: async ({ employeeInit }, use) => {
    await use(new BadgesSetPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tribesPage: async ({ employeeInit }, use) => {
    await use(new TribesPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  // tribesSetPage: async ({ employeeInit }, use) => {
  // await use(new TribesSetPage(employeeInit.page, ENV.PLATFORM_URL));
  // },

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

  profilePage: async ({ employeeInit }, use) => {
    await use(new ProfilePage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectCourseCfgPage: async ({ employeeInit }, use) => {
    await use(new ProjectConfiguratorPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsPage: async ({ employeeInit }, use) => {
    await use(new ProjectsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsExamsPage: async ({ employeeInit }, use) => {
    await use(new ProjectsExamsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsModulesGroupPage: async ({ employeeInit }, use) => {
    await use(new ProjectsModulesGroupPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsModulesGenericPage: async ({ employeeInit }, use) => {
    await use(new ProjectsModulesGenericPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsModulesIndividualPage: async ({ employeeInit }, use) => {
    await use(new ProjectsModulesIndividualPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  projectsModulesInternshipPage: async ({ employeeInit }, use) => {
    await use(new ProjectsModulesInternshipPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  shiftDaysPage: async ({ employeeInit }, use) => {
    await use(new ShiftDaysPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  studyProgramsPage: async ({ employeeInit }, use) => {
    await use(new StudyProgramsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  studyProgramsCardPage: async ({ employeeInit }, use) => {
    await use(new StudyProgramsCardPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tournamentsPage: async ({ employeeInit }, use) => {
    await use(new TournamentsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tournamentsSetPage: async ({ employeeInit }, use) => {
    await use(new TournamentsSetPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tournamentsCardPage: async ({ employeeInit }, use) => {
    await use(new TournamentsCardPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tournamentsCardEditPointsPage: async ({ employeeInit }, use) => {
    await use(new TournamentsCardEditPointsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tasksPage: async ({ employeeInit }, use) => {
    await use(new TasksPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tasksSetPage: async ({ employeeInit }, use) => {
    await use(new TasksSetPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tasksPreviewPage: async ({ employeeInit }, use) => {
    await use(new TasksPreviewPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tasksChecklistPage: async ({ employeeInit }, use) => {
    await use(new TasksChecklistPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tasksChecklistPreviewPage: async ({ employeeInit }, use) => {
    await use(new TasksChecklistPreviewPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  tasksSettingsPage: async ({ employeeInit }, use) => {
    await use(new TasksSettingsPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  deadlinesPage: async ({ employeeInit }, use) => {
    await use(new DeadlinesPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  deadlinesManagementPage: async ({ employeeInit }, use) => {
    await use(new DeadlinesManagementPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  apiHelper: async ({ employeeInit }, use) => {
    await use(new ApiHelper(employeeInit.apiContextContainer, ENV.PLATFORM_URL));
  },
});

export { expect };
