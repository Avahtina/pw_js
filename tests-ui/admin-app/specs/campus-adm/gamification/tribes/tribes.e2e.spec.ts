import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA ,FILE_DATA} from '@utils/data';
import * as Model from '@api/model/request';
import { DataHelper, GeneratorHelper } from '@utils/helpers';
import { ROLES} from '@utils/graphql/generated/schema.generated';

import fs from 'fs';
import path from 'path';


test.describe('Администратор кампуса → Геймификация → Трайбы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);
  });

  test('#ID-118537 Создать трайб', async ({ tribesPage, tribesSetPage, apiHelper }) => {
    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    const backgroundsData = await apiHelper.dictionary.getCoalitionBackgrounds();
    const backgroundData = DataHelper.getRandomElement(backgroundsData);

    const masterAvatarsData = await apiHelper.dictionary.getCoalitionMasterAvatars();
    const avatarData = DataHelper.getRandomElement(masterAvatarsData);

    const academicYearsData = await apiHelper.dictionary.getAcademicYears();
    const stagesData = await apiHelper.businessAdmin.getStagesWithNames(academicYearsData[0].id);
    const stageData = DataHelper.getRandomElement(stagesData);

    const tribeModel = new Model.GameCoalitionRequest({
      masterUserId: userData.userId,
      stageId: Number(stageData.id),
      coalitionBackgroundId: backgroundData.id,
      masterAvatarId: avatarData.id,
      color: GeneratorHelper.colorRgb(),
    });

    await tribesPage.openTribes();
    await expect(tribesPage.tribesHeaderBlock.getLocator).toBeVisible();

    await tribesPage.createTribeButton.click();

    await tribesSetPage.titleField.fill(tribeModel.name);
    await tribesSetPage.typeDropdown.chooseOption(stageData.name);
    await tribesSetPage.typeColorDropdown.fillAndChooseOption(tribeModel.color);
    // await tribesSetPage.tribesFileField.setInputFiles(FILE_DATA.IMAGE.JPEG);
    // await expect(tribesSetPage.tribesInfoPreviewFileBlock.getLocator).toBeVisible();

    const pngImagePath = FILE_DATA.IMAGE.PNG;
    const imageDir = path.dirname(pngImagePath);

    if (fs.existsSync(imageDir)) {
    } else {
      fs.mkdirSync(imageDir, { recursive: true });
    }

    if (!fs.existsSync(pngImagePath)) {
      // Минимальный валидный PNG 1x1 пиксель
      const minimalPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
      fs.writeFileSync(pngImagePath, minimalPng);
    }

    await tribesSetPage.tribesFileField.setInputFiles(pngImagePath);
    await expect(tribesSetPage.page.locator('text="Недопустимый формат файла"')).toBeHidden({ timeout: 5000 });

    const backgroundItems = tribesSetPage.page.locator('[data-testid="Containers.Tribes.DialogFormTribe.BackgroundItem"]');
    const backgroundCount = await backgroundItems.count();
    if (backgroundCount > 0) {
      const randomBackgroundIndex = Math.floor(Math.random() * backgroundCount);
      await backgroundItems.nth(randomBackgroundIndex).click();
    }

    await tribesSetPage.masterDropdown.fillAndChooseOption('Конфигуратор Кампуса');
    // await expect(tribesSetPage.page.locator('[data-testid="Containers.Tribes.DialogFormTribe.AvatarItem"]').first()).toBeVisible({ timeout: 5000 });

    const avatarItems = tribesSetPage.page.locator('[data-testid="Containers.Tribes.DialogFormTribe.AvatarItem"]');
    const avatarCount = await avatarItems.count();
    if (avatarCount > 0) {
      const randomAvatarIndex = Math.floor(Math.random() * avatarCount);
      await avatarItems.nth(randomAvatarIndex).click();

      await expect(avatarItems.nth(randomAvatarIndex)).toHaveAttribute('aria-selected', 'true');
    }

    await tribesSetPage.createTribeButton.click();
    await expect(tribesPage.tribeItemBlock(tribeModel.name).getLocator).toBeVisible();
  });
});




