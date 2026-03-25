import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA, FILE_DATA } from '@utils/data';

import * as Model from '@api/model/request';
import { DataHelper, GeneratorHelper } from '@utils/helpers';
import { ROLES } from '@utils/graphql/generated/schema.generated';

test.describe('Администратор кампуса → Геймификация → Трайбы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);
  });

  test('#ID-118537 Создать трайб', async ({ tribesPage, apiHelper }) => {
    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    const academicYearsData = await apiHelper.dictionary.getAcademicYears();
    const stagesData = await apiHelper.businessAdmin.getStagesWithNames(academicYearsData[0].id);
    const stageData = DataHelper.getRandomElement(stagesData);

    const tribeModel = new Model.GameCoalitionRequest({ masterUserId: userData.userId, stageId: Number(stageData.id) });
    const backgroundImageNumber = GeneratorHelper.rangeNumber(1, 24);
    const masterAvatarImageNumber = GeneratorHelper.rangeNumber(1, 8);

    await tribesPage.openTribes();
    await expect(tribesPage.tribesHeaderBlock.getLocator).toBeVisible();

    await tribesPage.createTribeButton.click();
    await expect(tribesPage.setModal.createTribeHeaderBlock.getLocator, 'Наличие заголовка').toBeVisible();
    await expect(tribesPage.setModal.createTribeButton.getLocator, 'Кнопка «Создать трайб» не активна').toBeDisabled();

    await tribesPage.setModal.titleField.fill(tribeModel.name);
    await tribesPage.setModal.stageDropdown.chooseOption(stageData.name);
    await tribesPage.setModal.typeColorDropdown.fillAndChooseOption(tribeModel.color);
    await tribesPage.setModal.tribesFileField.setInputFiles(FILE_DATA.IMAGE.PNG);
    await tribesPage.setModal.backgroundCardButton(backgroundImageNumber).click();
    await tribesPage.setModal.masterDropdown.fillAndChooseFirstOption(userData.login);
    await tribesPage.setModal.masterAvatarCardButton(masterAvatarImageNumber).click();
    await expect(tribesPage.setModal.createTribeButton.getLocator, 'Кнопка «Создать трайб» активна').toBeEnabled();

    await tribesPage.setModal.createTribeButton.click();
    await expect(tribesPage.base.toastBlock('Трайб успешно создан!').getLocator, 'Наличие тоста об успешном создании').toBeVisible();

    await tribesPage.base.filterSearchBarField.fill(tribeModel.name);
    await expect(tribesPage.tribeItemBlock(tribeModel.name).getLocator, 'Наличие созданной карточки в списке').toBeVisible();

    await expect.soft(tribesPage.tribeItemNameButton(tribeModel.name).getLocator, 'Соответствие наименования').toHaveText(tribeModel.name);
    await expect.soft(tribesPage.tribeItemStageBlock(tribeModel.name).getLocator, 'Соответствие параллели').toHaveText(stageData.name);
    await expect.soft(tribesPage.tribeItemPointsBlock(tribeModel.name).getLocator, 'Соответствие баллов').toHaveText('0');
    await expect.soft(tribesPage.tribeItemTournamentBlock(tribeModel.name).getLocator, 'Соответствие турнира').toHaveText('Не задан');
    await expect.soft(tribesPage.tribeItemTimeEndBlock(tribeModel.name).getLocator, 'Соответствие времени окончания').toHaveText('-');
  });
});
