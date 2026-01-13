import { expect, test } from '../../../fixtures/employee.fixtures';

import { AUTH_DATA } from '../../../../../utils/data';
import { DataHelper } from '../../../../../utils/helpers';
import { SchoolRequest } from '../../../../../tests-api/model/request';

const toastMessage = { add: 'Кампус создан', publish: 'Курс опубликован' };

test.describe('Администратор продукта → Кампус → Кампусы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-46393 Добавить запись', async ({ campusesPage, campusesSetPage, apiHelper }) => {
    const timeZones = await apiHelper.user.getAvailableTimeZones();
    const timeZone = DataHelper.getRandomElement(timeZones);
    const campusModel = new SchoolRequest({ timeZoneId: timeZone.zoneId });

    await campusesPage.openCampuses();
    await expect(campusesPage.campusesHeaderBlock.getLocator).toBeVisible();

    await campusesPage.addCampusButton.click();
    await expect(campusesSetPage.newCampusHeaderBlock.getLocator).toBeVisible();
    await expect.soft(campusesSetPage.base.saveButton.getLocator).toBeDisabled();

    await campusesSetPage.fullNameField.fill(campusModel.fullName);
    await campusesSetPage.shortNameField.fill(campusModel.shortName);
    await campusesSetPage.timeZoneDropdown.chooseOption(timeZone.zoneName);
    await campusesSetPage.examUrlField.fill(campusModel.examUrl);
    await campusesSetPage.emailField.fill(campusModel.email);

    await campusesSetPage.base.saveButton.click();
    await expect(campusesSetPage.modal.createCampusHeaderBlock.getLocator).toBeVisible();

    await campusesSetPage.modal.yesCreateButton.click();
    await expect(campusesPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await campusesPage.base.filterSearchBarField.fill(campusModel.fullName);
    await expect(campusesPage.table.rowBlock(campusModel.fullName).getLocator).toBeVisible();

    const campusCells = await campusesPage.table.rowValues(campusModel.fullName).getAllCells();
    expect.soft(campusCells[0], 'Проверка колонки «Название»').toContain(campusModel.fullName);
    expect.soft(campusCells[1], 'Проверка колонки «Часовой пояс»').toEqual(timeZone.zoneName);
    expect.soft(campusCells[2], 'Проверка колонки «Почта»').toEqual(campusModel.email);
    expect.soft(campusCells[3], 'Проверка колонки «Url экзаменационного приложения»').toEqual(campusModel.examUrl);
  });
});
