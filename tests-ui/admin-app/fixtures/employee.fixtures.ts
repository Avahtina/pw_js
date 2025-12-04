import ENV from '../../../utils/ENV';
import { expect, test as base } from '../../base/fixtures/base.fixtures';

import { ApiHelper } from '../../../utils/helpers';
import { EmployeeInit } from '../elements/employee.init';
import { DeadlinesManagementPage } from '../elements/page-objects/edu-activities/deadlines-management/deadlines-management.page';
import { AuthPage } from '../../auth-app/elements/page-objects/auth/auth.page';

interface EmployeeFixtures {
  apiHelper: ApiHelper;
  employeeInit: EmployeeInit;

  authPage: AuthPage;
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

  deadlinesManagementPage: async ({ employeeInit }, use) => {
    await use(new DeadlinesManagementPage(employeeInit.page, ENV.PLATFORM_URL));
  },

  apiHelper: async ({ employeeInit }, use) => {
    await use(new ApiHelper(employeeInit.apiContextContainer, ENV.PLATFORM_URL));
  },
});

export { expect };
