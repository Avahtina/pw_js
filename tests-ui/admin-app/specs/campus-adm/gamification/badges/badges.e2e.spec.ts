import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA, FILE_DATA } from '../../../../../../utils/data';

import { CommonHelper, DataHelper, GeneratorHelper } from '../../../../../../utils/helpers';

import { BadgeAwardInputModelRequest, AwardsGiveBadgeByLoginsModelRequest } from '../../../../../../tests-api/model/request';
import ENV from '../../../../../../utils/ENV';
import { ROLES } from '../../../../../../utils/graphql/generated/schema.generated';
import { DateEnum } from '../../../../../../utils/enums';

let badgeKindData: { id: number; name: string; order: number };
let activeSchoolData: { id: string; shortName: string; organizationHierarchyTypeId: string };
let currentSchoolData: {
  userId: string;
  roleCode: string;
  displayableName: string;
  orgUnitId: string;
  orgUnitType?: string;
  orgUnitShortName: string;
  orgUnitFullName: string;
};

const toastMessage = {
  delete: 'Badge успешно удален!',
  duplicate: 'Badge успешно дублирован!',
  add: 'Badge успешно создан!',
  edit: 'Badge успешно изменен!',
};

test.describe('Администратор кампуса → Геймификация → Список badges', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    const badgesKindData = await apiHelper.gamification.getBadgeKinds();
    badgeKindData = DataHelper.getRandomElement(badgesKindData);

    const activeSchoolsData = await apiHelper.school21.getActiveS21Campuses();
    activeSchoolData = DataHelper.getRandomElement(activeSchoolsData);

    const getCurrentSchoolData = await apiHelper.user.getCurrentUserSchoolRoles();
    currentSchoolData = DataHelper.getRandomElement(getCurrentSchoolData);
  });

  test('#ID-118421 Геймификация. Список badges. Найти запись', async ({ apiHelper, badgesPage }) => {
    const notExistBadgeName = GeneratorHelper.productName();

    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.base.filterSearchBarField.fill(badgeModel.name);
    await expect(badgesPage.badgeItemBlock(badgeModel.name).getLocator).toBeVisible();

    await badgesPage.base.filterSearchBarField.fill(notExistBadgeName);
    await expect(badgesPage.base.emptyResultBlock.getLocator).toBeVisible();
  });

  test('#ID-118422 Геймификация. Список badges. Удалить бейдж своего кампуса', async ({ apiHelper, badgesPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).chooseOption('Удалить');
    await expect(badgesPage.modal.deleteBadgeHeaderBlock.getLocator).toBeVisible();

    await badgesPage.modal.yesDeleteButton.click();
    await expect(badgesPage.modal.deleteBadgeHeaderBlock.getLocator).toBeHidden();
    await expect(badgesPage.badgeItemBlock(badgeModel.name).getLocator).toBeHidden();
    await expect(badgesPage.base.toastBlock(toastMessage.delete).getLocator).toBeVisible();
  });

  test('#ID-118423 Геймификация. Список badges. Удалить выданный бейдж своего кампуса', async ({ apiHelper, badgesPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    const awardId = await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    const addAwardToUsersData = new AwardsGiveBadgeByLoginsModelRequest({
      awardId: awardId.id,
      logins: [AUTH_DATA.STUDENT.USERNAME],
    });
    await apiHelper.businessAdmin.s21MassAddAwardToUsers(addAwardToUsersData.awardId, addAwardToUsersData.logins, addAwardToUsersData.comment);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).chooseOption('Удалить');
    await expect(badgesPage.modal.deleteBadgeHeaderBlock.getLocator).toBeVisible();

    await badgesPage.modal.yesDeleteButton.click();
    await expect(badgesPage.modal.deleteBadgeHeaderBlock.getLocator).toBeHidden();
    await expect(badgesPage.badgeItemBlock(badgeModel.name).getLocator).toBeHidden();
    await expect(badgesPage.base.toastBlock(toastMessage.delete).getLocator).toBeVisible();
  });

  test('#ID-118424 Геймификация. Список badges. Дублировать бейдж своего кампуса', async ({ apiHelper, badgesPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).expandOptions();
    await expect(badgesPage.duplicateBadgeButton.getLocator).toBeDisabled();
  });

  test('#ID-118425 Геймификация. Список badges. Дублировать бейдж чужого кампуса', async ({ apiHelper, badgesPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    await apiHelper.award.createBadgeAward(badgeModel, activeSchoolData.id);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).chooseOption('Дублировать');
    await expect(badgesPage.base.toastBlock(toastMessage.duplicate).getLocator).toBeVisible();
    await expect(badgesPage.badgeItemBlock(badgeModel.name).getLocator).toHaveCount(2);
  });

  test('#ID-118426 Геймификация. Список badges. Удалить бейдж чужого кампуса', async ({ apiHelper, badgesPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    await apiHelper.award.createBadgeAward(badgeModel, activeSchoolData.id);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).expandOptions();
    await expect(badgesPage.deleteBadgeButton.getLocator).toBeDisabled();
  });

  test('#ID-118427 Геймификация. Список badges. Посмотреть кому выдан бейдж у чужого кампуса', async ({ apiHelper, badgesPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    await apiHelper.award.createBadgeAward(badgeModel, activeSchoolData.id);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).expandOptions();
    await expect(badgesPage.issuedToBadgeButton.getLocator).toBeDisabled();
  });

  test('#ID-118428 Геймификация. Список badges. Посмотреть кому выдан бейдж у своего кампуса', async ({ apiHelper, badgesPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    const awardId = await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    const addAwardToUsersData = new AwardsGiveBadgeByLoginsModelRequest({
      awardId: awardId.id,
      logins: [AUTH_DATA.STUDENT.USERNAME],
    });
    await apiHelper.businessAdmin.s21MassAddAwardToUsers(addAwardToUsersData.awardId, addAwardToUsersData.logins, addAwardToUsersData.comment);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).chooseOption('Кому выдали');
    await expect(badgesPage.issuedToUsersItemBlock(AUTH_DATA.STUDENT.USERNAME).getLocator).toBeVisible();
  });

  test('#ID-118429 Геймификация. Список badges. Найти студента в форме «Кому выдан»', async ({ apiHelper, badgesPage }) => {
    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    const notExistBadgeName = GeneratorHelper.productName();

    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    const awardId = await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    const addAwardToUsersData = new AwardsGiveBadgeByLoginsModelRequest({
      awardId: awardId.id,
      logins: [userData.login],
    });
    await apiHelper.businessAdmin.s21MassAddAwardToUsers(addAwardToUsersData.awardId, addAwardToUsersData.logins, addAwardToUsersData.comment);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).chooseOption('Кому выдали');
    await expect(badgesPage.issuedToUsersItemBlock(userData.login).getLocator).toBeVisible();

    await badgesPage.base.filterSearchBarField.fill(userData.login);
    await expect(badgesPage.issuedToUsersItemBlock(userData.login).getLocator).toBeVisible();

    await badgesPage.base.filterSearchBarField.fill(notExistBadgeName);
    await expect(badgesPage.base.emptyResultBlock.getLocator).toBeVisible();
  });

  test('#ID-118430 Геймификация. Список badges. Добавить бейдж с наградами без рангов', async ({ apiHelper, badgesPage, badgesSetPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });

    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);
    const rankAwardNumber = `${badgeModel.awardBounties[0].coalitionPoints}`;

    const softSkillTypesData = await apiHelper.school21.getSoftSkillTypes();
    const softSkillTypeData = DataHelper.getRandomElement(softSkillTypesData);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.createBadgeButton.click();

    await expect(badgesSetPage.newBadgeHeaderBlock.getLocator).toBeVisible();

    await expect.soft(badgesSetPage.saveButton.getLocator).toBeDisabled();
    await expect.soft(badgesSetPage.campusDropdown.getLocator).toHaveText(currentSchoolData.orgUnitShortName);

    await badgesSetPage.titleField.fill(badgeModel.name);
    await badgesSetPage.descriptionField.fill(badgeModel.description);
    await badgesSetPage.typeDropdown.chooseOption(badgeKindData.name);
    await badgesSetPage.emblemFileField.getLocator.setInputFiles(FILE_DATA.IMAGE.PNG);

    await badgesSetPage.awardsDropdown.chooseOption(softSkillTypeData.name);
    await badgesSetPage.awardPointsField.fill(rankAwardNumber);

    await badgesSetPage.saveButton.click();
    await expect(badgesPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(badgesPage.badgeItemBlock(badgeModel.name).getLocator).toBeVisible();

    const badgeCells = await badgesPage.badgeItemValuesBlock(badgeModel.name).getAllCells();
    expect.soft(badgeCells[1], 'Проверка колонки «Название»').toEqual(badgeModel.name);
    expect.soft(badgeCells[2], 'Проверка колонки «Создано»').toContain(currentDate);
    expect.soft(badgeCells[3], 'Проверка колонки «Кампус»').toEqual(currentSchoolData.orgUnitShortName);
    expect.soft(badgeCells[4], 'Проверка колонки «Выдано»').toContain('0');
    expect.soft(badgeCells[5], 'Проверка колонки «Тип»').toEqual(badgeKindData.name);
    expect.soft(badgeCells[6], 'Проверка колонки «Формат выдачи»').toContain('Ручная');

    await badgesPage.badgeItemOpenAward(badgeModel.name).click();
    await expect(badgesPage.awardTypeSingle(badgeModel.name).getLocator).toContainText(softSkillTypeData.name);
    await expect(badgesPage.awardValueSingle(badgeModel.name).getLocator).toContainText(`+${rankAwardNumber}`);
  });

  test('#ID-118431 Геймификация. Список badges. Добавить бейдж с наградами и рангами', async ({ apiHelper, badgesPage, badgesSetPage }) => {
    const rank = {
      junior: 'Junior',
      strongJunior: 'Strong Junior',
      middle: 'Middle',
      strongMiddle: 'Strong Middle',
      senior: 'Senior',
    };

    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });

    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);
    const rankJuniorAwardNumber = `${badgeModel.awardBounties[0].coalitionPoints}`;
    const rankStrongJuniorAwardNumber = `${badgeModel.awardBounties[0].coalitionPoints}`;
    const rankMiddleAwardNumber = `${badgeModel.awardBounties[0].coalitionPoints}`;
    const rankStrongMiddleAwardNumber = `${badgeModel.awardBounties[0].coalitionPoints}`;
    const rankSeniorAwardNumber = `${badgeModel.awardBounties[0].coalitionPoints}`;

    const softSkillTypesData = await apiHelper.school21.getSoftSkillTypes();
    const softSkillJuniorTypeData = DataHelper.getRandomElement(softSkillTypesData);
    const softSkillStrongJuniorTypeData = DataHelper.getRandomElement(softSkillTypesData);
    const softSkillMiddleTypeData = DataHelper.getRandomElement(softSkillTypesData);
    const softSkillStrongMiddleTypeData = DataHelper.getRandomElement(softSkillTypesData);
    const softSkillSeniorTypeData = DataHelper.getRandomElement(softSkillTypesData);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.createBadgeButton.click();

    await expect(badgesSetPage.newBadgeHeaderBlock.getLocator).toBeVisible();

    await expect.soft(badgesSetPage.saveButton.getLocator).toBeDisabled();
    await expect.soft(badgesSetPage.campusDropdown.getLocator).toHaveText(currentSchoolData.orgUnitShortName);

    await badgesSetPage.titleField.fill(badgeModel.name);
    await badgesSetPage.descriptionField.fill(badgeModel.description);
    await badgesSetPage.typeDropdown.chooseOption(badgeKindData.name);
    await badgesSetPage.emblemFileField.getLocator.setInputFiles(FILE_DATA.IMAGE.PNG);

    await badgesSetPage.rankingSwitch.click();

    await badgesSetPage.rankAwardsDropdown(rank.junior).chooseOption(softSkillJuniorTypeData.name);
    await badgesSetPage.rankAwardPointsField(rank.junior).fill(rankJuniorAwardNumber);
    await badgesSetPage.rankAwardsDropdown(rank.strongJunior).chooseOption(softSkillStrongJuniorTypeData.name);
    await badgesSetPage.rankAwardPointsField(rank.strongJunior).fill(rankStrongJuniorAwardNumber);
    await badgesSetPage.rankAwardsDropdown(rank.middle).chooseOption(softSkillMiddleTypeData.name);
    await badgesSetPage.rankAwardPointsField(rank.middle).fill(rankMiddleAwardNumber);
    await badgesSetPage.rankAwardsDropdown(rank.strongMiddle).chooseOption(softSkillStrongMiddleTypeData.name);
    await badgesSetPage.rankAwardPointsField(rank.strongMiddle).fill(rankStrongMiddleAwardNumber);
    await badgesSetPage.rankAwardsDropdown(rank.senior).chooseOption(softSkillSeniorTypeData.name);
    await badgesSetPage.rankAwardPointsField(rank.senior).fill(rankSeniorAwardNumber);

    await badgesSetPage.saveButton.click();
    await expect(badgesPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(badgesPage.badgeItemBlock(badgeModel.name).getLocator).toBeVisible();

    const badgeCells = await badgesPage.badgeItemValuesBlock(badgeModel.name).getAllCells();
    expect.soft(badgeCells[1], 'Проверка колонки «Название»').toEqual(badgeModel.name);
    expect.soft(badgeCells[2], 'Проверка колонки «Создано»').toContain(currentDate);
    expect.soft(badgeCells[3], 'Проверка колонки «Кампус»').toEqual(currentSchoolData.orgUnitShortName);
    expect.soft(badgeCells[4], 'Проверка колонки «Выдано»').toContain('0');
    expect.soft(badgeCells[5], 'Проверка колонки «Тип»').toEqual(badgeKindData.name);
    expect.soft(badgeCells[6], 'Проверка колонки «Формат выдачи»').toContain('Ручная');

    await badgesPage.badgeItemOpenAward(badgeModel.name).click();
    await expect(badgesPage.awardTypeInList(rank.junior).getLocator).toContainText(softSkillJuniorTypeData.name);
    await expect(badgesPage.awardValueInList(rank.junior).getLocator).toContainText(`+${rankJuniorAwardNumber}`);

    await expect(badgesPage.awardTypeInList(rank.strongJunior).getLocator).toContainText(softSkillStrongJuniorTypeData.name);
    await expect(badgesPage.awardValueInList(rank.strongJunior).getLocator).toContainText(`+${rankStrongJuniorAwardNumber}`);

    await expect(badgesPage.awardTypeInList(rank.middle).getLocator).toContainText(softSkillMiddleTypeData.name);
    await expect(badgesPage.awardValueInList(rank.middle).getLocator).toContainText(`+${rankMiddleAwardNumber}`);

    await expect(badgesPage.awardTypeInList(rank.strongMiddle).getLocator).toContainText(softSkillStrongMiddleTypeData.name);
    await expect(badgesPage.awardValueInList(rank.strongMiddle).getLocator).toContainText(`+${rankStrongMiddleAwardNumber}`);

    await expect(badgesPage.awardTypeInList(rank.senior).getLocator).toContainText(softSkillSeniorTypeData.name);
    await expect(badgesPage.awardValueInList(rank.senior).getLocator).toContainText(`+${rankSeniorAwardNumber}`);
  });

  test('#ID-118432 Геймификация. Список badges. Добавить бейдж без наград', async ({ badgesPage, badgesSetPage }) => {
    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);

    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.createBadgeButton.click();

    await expect(badgesSetPage.newBadgeHeaderBlock.getLocator).toBeVisible();

    await expect.soft(badgesSetPage.saveButton.getLocator).toBeDisabled();
    await expect.soft(badgesSetPage.campusDropdown.getLocator).toHaveText(currentSchoolData.orgUnitShortName);

    await badgesSetPage.titleField.fill(badgeModel.name);
    await badgesSetPage.descriptionField.fill(badgeModel.description);
    await badgesSetPage.typeDropdown.chooseOption(badgeKindData.name);
    await badgesSetPage.emblemFileField.getLocator.setInputFiles(FILE_DATA.IMAGE.PNG);

    await badgesSetPage.rewardsSwitch.click();
    await expect(badgesSetPage.modal.offAwardsBadgeHeaderBlock.getLocator).toBeVisible();

    await badgesSetPage.modal.yesOffAwardsButton.click();
    await expect(badgesSetPage.modal.offAwardsBadgeHeaderBlock.getLocator).toBeHidden();

    await badgesSetPage.saveButton.click();
    await expect(badgesPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(badgesPage.badgeItemBlock(badgeModel.name).getLocator).toBeVisible();

    const badgeCells = await badgesPage.badgeItemValuesBlock(badgeModel.name).getAllCells();
    expect.soft(badgeCells[1], 'Проверка колонки «Название»').toEqual(badgeModel.name);
    expect.soft(badgeCells[2], 'Проверка колонки «Создано»').toContain(currentDate);
    expect.soft(badgeCells[3], 'Проверка колонки «Кампус»').toEqual(currentSchoolData.orgUnitShortName);
    expect.soft(badgeCells[4], 'Проверка колонки «Выдано»').toContain('0');
    expect.soft(badgeCells[5], 'Проверка колонки «Тип»').toEqual(badgeKindData.name);
    expect.soft(badgeCells[6], 'Проверка колонки «Формат выдачи»').toContain('Ручная');

    await expect(badgesPage.badgeItemOpenAward(badgeModel.name).getLocator).toBeHidden();
  });

  test('#ID-118433 Геймификация. Список badges. Отредактировать бейдж своего кампуса', async ({ apiHelper, badgesPage, badgesSetPage }) => {
    const badgesKindData = await apiHelper.gamification.getBadgeKinds();
    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);

    const anotherBadgeKindData = DataHelper.getRandomElement(badgesKindData);
    const anotherDescription = GeneratorHelper.paragraph();
    const anotherTitle = CommonHelper.getUnique(GeneratorHelper.productName());

    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).chooseOption('Редактировать');

    await expect.soft(badgesSetPage.campusDropdown.getLocator).toHaveText(currentSchoolData.orgUnitShortName);

    await expect(badgesSetPage.titleField.getLocator).toHaveValue(badgeModel.name);
    await expect(badgesSetPage.descriptionField.getLocator).toHaveText(badgeModel.description);
    await expect(badgesSetPage.typeDropdown.getLocator).toHaveText(badgeKindData.name);

    await badgesSetPage.titleField.fill(anotherTitle);
    await badgesSetPage.descriptionField.fill(anotherDescription);
    await badgesSetPage.typeDropdown.chooseOption(anotherBadgeKindData.name);

    await badgesSetPage.saveButton.click();
    await expect(badgesPage.base.toastBlock(toastMessage.edit).getLocator).toBeVisible();
    await expect(badgesPage.badgeItemBlock(anotherTitle).getLocator).toBeVisible();

    const badgeCells = await badgesPage.badgeItemValuesBlock(anotherTitle).getAllCells();
    expect.soft(badgeCells[1], 'Проверка колонки «Название»').toEqual(anotherTitle);
    expect.soft(badgeCells[2], 'Проверка колонки «Создано»').toContain(currentDate);
    expect.soft(badgeCells[3], 'Проверка колонки «Кампус»').toEqual(currentSchoolData.orgUnitShortName);
    expect.soft(badgeCells[4], 'Проверка колонки «Выдано»').toContain('0');
    expect.soft(badgeCells[5], 'Проверка колонки «Тип»').toEqual(anotherBadgeKindData.name);
    expect.soft(badgeCells[6], 'Проверка колонки «Формат выдачи»').toContain('Ручная');
  });

  test('#ID-118434 Геймификация. Список badges. Отредактировать бейдж чужого кампуса', async ({ apiHelper, badgesPage, badgesSetPage }) => {
    const badgeModel = new BadgeAwardInputModelRequest({
      badgeKindId: badgeKindData.id,
    });
    await apiHelper.award.createBadgeAward(badgeModel, activeSchoolData.id);

    await badgesPage.openBadges();
    await expect(badgesPage.badgesHeaderBlock.getLocator).toBeVisible();

    await badgesPage.badgeItemContextMenuAction(badgeModel.name).chooseOption('Редактировать');

    await expect(badgesSetPage.titleField.getLocator).toHaveValue(badgeModel.name);
    await expect(badgesSetPage.descriptionField.getLocator).toHaveValue(badgeModel.description);
    await expect(badgesSetPage.typeDropdown.getLocator).toHaveText(badgeKindData.name);
    await expect(badgesSetPage.campusDropdown.getLocator).toHaveText(activeSchoolData.shortName);

    await expect(badgesSetPage.titleField.getLocator).toBeDisabled();
    await expect(badgesSetPage.descriptionField.getLocator).toBeDisabled();
    await expect(badgesSetPage.campusDropdown.getLocator).toBeDisabled();
    await expect(badgesSetPage.typeDropdown.getLocator.locator('input')).toBeDisabled();

    await expect(badgesSetPage.saveButton.getLocator).toBeHidden();
  });
});
