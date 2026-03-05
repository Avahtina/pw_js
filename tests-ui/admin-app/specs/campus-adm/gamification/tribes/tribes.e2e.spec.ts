import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';

test('#ID-111544 Создать трайб»', async ({ tribesPage }) => {
  await tribesPage.openTribes();
  await expect(tribesPage.tribesHeaderBlock.getLocator).toBeVisible();
});
