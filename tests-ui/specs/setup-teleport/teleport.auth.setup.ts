import { test, expect } from 'base/fixtures/teleport/teleport.fixtures';

import ENV from '../../../utils/ENV';


test('Произвести аутентификацию в Teleport', async ({ teleportAuthPage }) => {
  await teleportAuthPage.openTeleportAuth();
  await teleportAuthPage.ssoButton.click();

  await teleportAuthPage.usernameField.fill(ENV.TELEPORT_AUTH_PASSWORD.LOGIN);
  await teleportAuthPage.passwordField.fill(ENV.TELEPORT_AUTH_PASSWORD.PASSWORD);

  await teleportAuthPage.loginButton.click();

  await expect(teleportAuthPage.base.h1HeaderBlock('Resources').getLocator).toBeVisible();
  await teleportAuthPage.page.context().storageState({ path: '../utils/teleport.local-storage.json' });
});
