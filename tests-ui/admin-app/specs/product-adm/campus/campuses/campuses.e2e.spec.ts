import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '../../../../../../utils/data';

import { SchoolRequest } from '../../../../../../tests-api/model/request';
import { DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';

let timeZone: { zoneId: string; zoneName: string };
const toastMessage = { add: 'Кампус создан', edit: 'Изменения сохранены', exist: 'Школа с таким названием уже заведена' };

test.describe('Администратор продукта → Кампус → Кампусы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    const timeZones = await apiHelper.user.getAvailableTimeZones();
    timeZone = DataHelper.getRandomElement(timeZones);
  });

  test('#ID-46393 Добавить запись', async ({ campusesPage, campusesSetPage }) => {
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
    await campusesSetPage.childCampusRadioButton.click();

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

  test('#ID-111226 Добавить запись без URL', async ({ campusesPage, campusesSetPage }) => {
    const campusModel = new SchoolRequest({ timeZoneId: timeZone.zoneId });

    await campusesPage.openCampuses();
    await expect(campusesPage.campusesHeaderBlock.getLocator).toBeVisible();

    await campusesPage.addCampusButton.click();
    await expect(campusesSetPage.newCampusHeaderBlock.getLocator).toBeVisible();

    await campusesSetPage.fullNameField.fill(campusModel.fullName);
    await campusesSetPage.shortNameField.fill(campusModel.shortName);
    await campusesSetPage.timeZoneDropdown.chooseOption(timeZone.zoneName);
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
    expect.soft(campusCells[3], 'Проверка колонки «Url экзаменационного приложения»').toEqual('URL не указан');
  });

  test('#ID-46525 Добавить запись с существующим наименованием', async ({ campusesPage, campusesSetPage, apiHelper }) => {
    const campusModel = new SchoolRequest({ timeZoneId: timeZone.zoneId });
    const campusData = await apiHelper.school21.saveSchool(campusModel);

    await campusesPage.openCampuses();
    await expect(campusesPage.campusesHeaderBlock.getLocator).toBeVisible();

    await campusesPage.addCampusButton.click();
    await expect(campusesSetPage.newCampusHeaderBlock.getLocator).toBeVisible();

    await campusesSetPage.fullNameField.fill(campusData.fullName);
    await campusesSetPage.shortNameField.fill(campusData.shortName);
    await campusesSetPage.timeZoneDropdown.chooseOption(timeZone.zoneName);
    await campusesSetPage.examUrlField.fill(campusData.examUrl);
    await campusesSetPage.emailField.fill(campusData.email);

    await campusesSetPage.base.saveButton.click();
    await expect(campusesSetPage.modal.createCampusHeaderBlock.getLocator).toBeVisible();

    await campusesSetPage.modal.yesCreateButton.click();
    await expect(campusesPage.base.toastBlock(toastMessage.exist).getLocator).toBeVisible();
  });

  test('#ID-46203 Отредактировать запись', async ({ campusesPage, campusesSetPage, apiHelper }) => {
    const campusModel = new SchoolRequest({ timeZoneId: timeZone.zoneId });
    const campusData = await apiHelper.school21.saveSchool(campusModel);

    const newTimeZones = await apiHelper.user.getAvailableTimeZones();
    const newTimeZone = DataHelper.getRandomElement(newTimeZones);
    const newCampusModel = new SchoolRequest({ timeZoneId: newTimeZone.zoneId });

    await campusesPage.openCampuses();
    await expect(campusesPage.campusesHeaderBlock.getLocator).toBeVisible();

    await campusesPage.base.filterSearchBarField.fill(campusData.fullName);
    await expect(campusesPage.table.rowBlock(campusData.fullName).getLocator).toBeVisible();

    await campusesPage.table.rowEditIconButton(campusData.fullName).click();
    await expect(campusesSetPage.base.pageHeaderBlock(campusData.shortName).getLocator).toBeVisible();
    await expect.soft(campusesSetPage.saveChangeButton.getLocator).toBeDisabled();
    await expect.soft(campusesSetPage.childCampusRadioButton.getLocator).toBeDisabled();

    await campusesSetPage.fullNameField.fill(newCampusModel.fullName);
    await campusesSetPage.shortNameField.fill(newCampusModel.shortName);
    await campusesSetPage.timeZoneDropdown.chooseOption(newTimeZone.zoneName);
    await campusesSetPage.examUrlField.fill(newCampusModel.examUrl);
    await campusesSetPage.emailField.fill(newCampusModel.email);

    await campusesSetPage.saveChangeButton.click();
    await expect(campusesSetPage.modal.editCampusHeaderBlock.getLocator).toBeVisible();

    await campusesSetPage.modal.yesSaveButton.click();
    await expect(campusesPage.base.toastBlock(toastMessage.edit).getLocator).toBeVisible();

    await campusesPage.base.filterSearchBarField.fill(newCampusModel.fullName);
    await expect(campusesPage.table.rowBlock(newCampusModel.fullName).getLocator).toBeVisible();

    const campusCells = await campusesPage.table.rowValues(newCampusModel.fullName).getAllCells();
    expect.soft(campusCells[0], 'Проверка колонки «Название»').toContain(newCampusModel.fullName);
    expect.soft(campusCells[1], 'Проверка колонки «Часовой пояс»').toEqual(newTimeZone.zoneName);
    expect.soft(campusCells[2], 'Проверка колонки «Почта»').toEqual(newCampusModel.email);
    expect.soft(campusCells[3], 'Проверка колонки «Url экзаменационного приложения»').toEqual(newCampusModel.examUrl);
  });

  test('#ID-46542 Отредактировать запись существующим наименованием', async ({ campusesPage, campusesSetPage, apiHelper }) => {
    const campusModel1 = new SchoolRequest({ timeZoneId: timeZone.zoneId });
    const campusData1 = await apiHelper.school21.saveSchool(campusModel1);

    const campusModel2 = new SchoolRequest({ timeZoneId: timeZone.zoneId });
    const campusData2 = await apiHelper.school21.saveSchool(campusModel2);

    await campusesPage.openCampuses();
    await expect(campusesPage.campusesHeaderBlock.getLocator).toBeVisible();

    await campusesPage.base.filterSearchBarField.fill(campusData1.fullName);
    await expect(campusesPage.table.rowBlock(campusData1.fullName).getLocator).toBeVisible();

    await campusesPage.table.rowEditIconButton(campusData1.fullName).click();
    await expect(campusesSetPage.base.pageHeaderBlock(campusData1.shortName).getLocator).toBeVisible();

    await campusesSetPage.fullNameField.fill(campusData2.fullName);
    await campusesSetPage.shortNameField.fill(campusData2.shortName);

    await campusesSetPage.saveChangeButton.click();
    await expect(campusesSetPage.modal.editCampusHeaderBlock.getLocator).toBeVisible();

    await campusesSetPage.modal.yesSaveButton.click();
    await expect(campusesPage.base.toastBlock(toastMessage.exist).getLocator).toBeVisible();
  });

  test('#ID-46256 Найти запись', async ({ campusesPage, apiHelper }) => {
    const notExistCampusName = GeneratorHelper.productName();
    const campusModel = new SchoolRequest({ timeZoneId: timeZone.zoneId });
    const campusData = await apiHelper.school21.saveSchool(campusModel);

    await campusesPage.openCampuses();
    await expect(campusesPage.campusesHeaderBlock.getLocator).toBeVisible();

    await campusesPage.base.filterSearchBarField.fill(campusData.fullName);
    await expect(campusesPage.table.rowBlock(campusData.fullName).getLocator).toBeVisible();

    await campusesPage.base.filterSearchBarField.fill(notExistCampusName);
    await expect(campusesPage.base.emptyResultBlock.getLocator).toBeVisible();
  });
});
