import { test as base, expect } from '@playwright/test';
import { TeleportInit } from '../../elements/page-objects/setup-teleport/teleport.init';
import { TeleportAuthPage } from '../../elements/page-objects/setup-teleport/teleport/teleport.auth.page';

interface TeleportFixtures {
  teleportInit: TeleportInit;
  teleportAuthPage: TeleportAuthPage;
}
// ToDo вырезать при необходимости если дев контур не будет под телепортом
export const test = base.extend<TeleportFixtures>({
  teleportInit: [
    async ({ browser }, use): Promise<void> => {
      const adminPanel = await TeleportInit.create(browser);
      await use(adminPanel);
      await adminPanel.currentContext.close();
    },
    { auto: true },
  ],

  teleportAuthPage: async ({ teleportInit }, use) => {
    await use(new TeleportAuthPage(teleportInit.page));
  },
});

export { expect };
