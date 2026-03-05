import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import ENV from '@utils/ENV';
import { DateEnum } from '@utils/enums';
import { ROLES } from '@utils/graphql/generated/schema.generated';

import { BadgeAwardInputModelRequest, CoinsGroupTransactionRequest } from '@api/model/request';
import { CommonHelper, DataHelper, GeneratorHelper } from '@utils/helpers';

const toastMessage = 'Операция совершена';

let userData: { userId: string; login: string; studentRoles: { id: string }[] };
let stageGroupData: { id: string; name: string; stage: number; studentNumber: number; classSubjects: { id: string }[] };

// TODO После появления возможности для добавления студентов, необходимо покрыть следующие кейсы:
// #ID-118474 Геймификация. Награждение. Отфильтровать записи (покрытие фильтра «Трайб»)
// #ID-118487 Геймификация. Награждение. Наградить участников «Tribe points» валютой
// #ID-118488 Геймификация. Награждение. Награждение по списку. Выдать награду «Tribe points» участникам
// #ID-118489 Геймификация. Награждение. Наградить участников не состоящих в трайбе «Tribe points» валютой
test.describe('Администратор кампуса → Геймификация → Награждение', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    const academicYearsData = await apiHelper.dictionary.getAcademicYears();
    const stageGroupsData = await apiHelper.businessAdmin.getStageGroups(academicYearsData[0].id);
    const filterStageGroupsData = stageGroupsData.filter((stage) => stage.studentNumber > 0 && stage.classSubjects.length > 0);
    stageGroupData = DataHelper.getRandomElement(filterStageGroupsData);

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT], filterStageGroups: [stageGroupData.id] });
    userData = DataHelper.getRandomElement(usersData);
  });

  test('#ID-118471 Найти запись', async ({ awardsPage }) => {
    const notExistName = GeneratorHelper.productName() + GeneratorHelper.numberStr(2);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(notExistName);
    await expect(awardsPage.base.emptyResultTitleBlock.getLocator).toBeVisible();
  });

  test('#ID-118476 Перейти в профиль участника', async ({ awardsPage, profilePage }) => {
    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.studentItemLoginButton(userData.login).click();
    await expect(profilePage.profileHeaderBlock(userData.login).getLocator).toBeVisible();
  });

  test('#ID-118477 Наградить участников «Coins» валютой', async ({ awardsPage }) => {
    const coinGroupData = new CoinsGroupTransactionRequest();
    const currentDateFormat = CommonHelper.getDateInFormat(GeneratorHelper.date(), DateEnum.ddMMyyyy);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();
    await expect(awardsPage.footerStudentCounterBlock.getLocator).toContainText('1');

    await awardsPage.footerRewardButton.click();
    await expect(awardsPage.rewardModal.rewardParticipantsHeaderBlock.getLocator).toBeVisible();

    await awardsPage.rewardModal.tabCoinsButton.click();
    await expect(awardsPage.rewardModal.selectedNumberBlock.getLocator).toHaveText('1');
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeDisabled();

    await awardsPage.rewardModal.amountCurrencyField.fill(coinGroupData.transactionAmount.toString());
    await awardsPage.rewardModal.commentField.fill(coinGroupData.comment);
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeEnabled();

    await awardsPage.rewardModal.giveCurrencyButton.click();
    await expect(awardsPage.rewardModal.confirmModal.confirmationHeaderBlock.getLocator).toBeVisible();
    await expect.soft(awardsPage.rewardModal.confirmModal.selectedNumberBlock.getLocator).toHaveText('1');
    await expect.soft(awardsPage.rewardModal.confirmModal.transactionBlock.getLocator).toHaveText(coinGroupData.transactionAmount.toString());

    await awardsPage.rewardModal.confirmModal.yesRewardButton.click();
    await expect(awardsPage.base.toastBlock(toastMessage).getLocator).toBeVisible();

    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();
    await expect.soft(awardsPage.studentItemDateButton(userData.login).getLocator).toContainText(currentDateFormat);
    await expect.soft(awardsPage.studentItemGiverLoginButton(userData.login).getLocator).toHaveText(AUTH_DATA.CAMPUS_ADM.USERNAME);
    await expect.soft(awardsPage.studentItemGivingInfoButton(userData.login).getLocator).toHaveText(`${coinGroupData.transactionAmount} coins`);
  });

  test('#ID-118478 Наградить участников «Badges» валютой', async ({ awardsPage, apiHelper }) => {
    const coinGroupData = new CoinsGroupTransactionRequest();
    const currentDateFormat = CommonHelper.getDateInFormat(GeneratorHelper.date(), DateEnum.ddMMyyyy);

    const badgesKindData = await apiHelper.gamification.getBadgeKinds();
    const badgeKindData = DataHelper.getRandomElement(badgesKindData);

    const badgeModel = new BadgeAwardInputModelRequest({ badgeKindId: badgeKindData.id });
    const badgeData = await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();
    await expect(awardsPage.footerStudentCounterBlock.getLocator).toContainText('1');

    await awardsPage.footerRewardButton.click();
    await expect(awardsPage.rewardModal.rewardParticipantsHeaderBlock.getLocator).toBeVisible();

    await awardsPage.rewardModal.tabBadgesButton.click();
    await expect(awardsPage.rewardModal.selectedNumberBlock.getLocator).toHaveText('1');
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeDisabled();

    await awardsPage.rewardModal.selectBadgeButton.click();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectButton.getLocator).toBeDisabled();

    await awardsPage.rewardModal.selectBadgeDrawer.searchFiled.fill(badgeData.name);
    await expect(awardsPage.rewardModal.selectBadgeDrawer.itemBlock(badgeData.name).getLocator).toBeVisible();

    await awardsPage.rewardModal.selectBadgeDrawer.itemCheckbox(badgeData.name).click();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectButton.getLocator).toBeEnabled();

    await awardsPage.rewardModal.selectBadgeDrawer.selectButton.click();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeHidden();

    await awardsPage.rewardModal.commentField.fill(coinGroupData.comment);
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeEnabled();

    await awardsPage.rewardModal.giveCurrencyButton.click();
    await expect(awardsPage.rewardModal.confirmModal.confirmationHeaderBlock.getLocator).toBeVisible();
    await expect.soft(awardsPage.rewardModal.confirmModal.selectedNumberBlock.getLocator).toHaveText('1');
    await expect.soft(awardsPage.rewardModal.confirmModal.selectedBadgeBlock.getLocator).toHaveText(badgeData.name);

    await awardsPage.rewardModal.confirmModal.yesRewardButton.click();
    await expect(awardsPage.base.toastBlock(toastMessage).getLocator).toBeVisible();

    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();
    await expect.soft(awardsPage.studentItemDateButton(userData.login).getLocator).toContainText(currentDateFormat);
    await expect.soft(awardsPage.studentItemGiverLoginButton(userData.login).getLocator).toHaveText(AUTH_DATA.CAMPUS_ADM.USERNAME);
    await expect.soft(awardsPage.studentItemGivingInfoButton(userData.login).getLocator).toHaveText(badgeData.name);
  });

  test('#ID-118484 Награждение по списку. Выдать награду «Coins» участникам', async ({ awardsPage }) => {
    const coinGroupData = new CoinsGroupTransactionRequest();
    const currentDateFormat = CommonHelper.getDateInFormat(GeneratorHelper.date(), DateEnum.ddMMyyyy);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.rewardAccordingToListButton.click();
    await expect(awardsPage.awardListDrawer.awardListHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.awardListDrawer.checkButton.getLocator).toBeDisabled();

    await awardsPage.awardListDrawer.studentLoginField.fill(userData.login);
    await expect(awardsPage.awardListDrawer.checkButton.getLocator).toBeEnabled();
    await expect(awardsPage.awardListDrawer.giveAwardButton.getLocator).toBeDisabled();

    await awardsPage.awardListDrawer.checkButton.click();
    await expect(awardsPage.awardListDrawer.giveAwardButton.getLocator).toBeEnabled();

    await awardsPage.awardListDrawer.giveAwardButton.click();
    await expect(awardsPage.rewardModal.rewardParticipantsHeaderBlock.getLocator).toBeVisible();

    await awardsPage.rewardModal.tabCoinsButton.click();
    await expect(awardsPage.rewardModal.selectedNumberBlock.getLocator).toHaveText('1');
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeDisabled();

    await awardsPage.rewardModal.amountCurrencyField.fill(coinGroupData.transactionAmount.toString());
    await awardsPage.rewardModal.commentField.fill(coinGroupData.comment);
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeEnabled();

    await awardsPage.rewardModal.giveCurrencyButton.click();
    await expect(awardsPage.rewardModal.confirmModal.confirmationHeaderBlock.getLocator).toBeVisible();
    await expect.soft(awardsPage.rewardModal.confirmModal.selectedNumberBlock.getLocator).toHaveText('1');
    await expect.soft(awardsPage.rewardModal.confirmModal.transactionBlock.getLocator).toHaveText(coinGroupData.transactionAmount.toString());

    await awardsPage.rewardModal.confirmModal.yesRewardButton.click();
    await expect(awardsPage.base.toastBlock(toastMessage).getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await expect.soft(awardsPage.studentItemDateButton(userData.login).getLocator).toContainText(currentDateFormat);
    await expect.soft(awardsPage.studentItemGiverLoginButton(userData.login).getLocator).toHaveText(AUTH_DATA.CAMPUS_ADM.USERNAME);
    await expect.soft(awardsPage.studentItemGivingInfoButton(userData.login).getLocator).toHaveText(`${coinGroupData.transactionAmount} coins`);
  });

  test('#ID-118485 Награждение по списку. Выдать награду «Badges» участникам', async ({ awardsPage, apiHelper }) => {
    const coinGroupData = new CoinsGroupTransactionRequest();
    const currentDateFormat = CommonHelper.getDateInFormat(GeneratorHelper.date(), DateEnum.ddMMyyyy);

    const badgesKindData = await apiHelper.gamification.getBadgeKinds();
    const badgeKindData = DataHelper.getRandomElement(badgesKindData);

    const badgeModel = new BadgeAwardInputModelRequest({ badgeKindId: badgeKindData.id });
    const badgeData = await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.rewardAccordingToListButton.click();
    await expect(awardsPage.awardListDrawer.awardListHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.awardListDrawer.checkButton.getLocator).toBeDisabled();

    await awardsPage.awardListDrawer.studentLoginField.fill(userData.login);
    await expect(awardsPage.awardListDrawer.checkButton.getLocator).toBeEnabled();
    await expect(awardsPage.awardListDrawer.giveAwardButton.getLocator).toBeDisabled();

    await awardsPage.awardListDrawer.checkButton.click();
    await expect(awardsPage.awardListDrawer.giveAwardButton.getLocator).toBeEnabled();

    await awardsPage.awardListDrawer.giveAwardButton.click();
    await expect(awardsPage.rewardModal.rewardParticipantsHeaderBlock.getLocator).toBeVisible();

    await awardsPage.rewardModal.tabBadgesButton.click();
    await expect(awardsPage.rewardModal.selectedNumberBlock.getLocator).toHaveText('1');
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeDisabled();

    await awardsPage.rewardModal.selectBadgeButton.click();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectButton.getLocator).toBeDisabled();

    await awardsPage.rewardModal.selectBadgeDrawer.searchFiled.fill(badgeData.name);
    await expect(awardsPage.rewardModal.selectBadgeDrawer.itemBlock(badgeData.name).getLocator).toBeVisible();

    await awardsPage.rewardModal.selectBadgeDrawer.itemCheckbox(badgeData.name).click();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectButton.getLocator).toBeEnabled();

    await awardsPage.rewardModal.selectBadgeDrawer.selectButton.click();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeHidden();

    await awardsPage.rewardModal.commentField.fill(coinGroupData.comment);
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeEnabled();

    await awardsPage.rewardModal.giveCurrencyButton.click();
    await expect(awardsPage.rewardModal.confirmModal.confirmationHeaderBlock.getLocator).toBeVisible();
    await expect.soft(awardsPage.rewardModal.confirmModal.selectedNumberBlock.getLocator).toHaveText('1');
    await expect.soft(awardsPage.rewardModal.confirmModal.selectedBadgeBlock.getLocator).toHaveText(badgeData.name);

    await awardsPage.rewardModal.confirmModal.yesRewardButton.click();
    await expect(awardsPage.base.toastBlock(toastMessage).getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await expect.soft(awardsPage.studentItemDateButton(userData.login).getLocator).toContainText(currentDateFormat);
    await expect.soft(awardsPage.studentItemGiverLoginButton(userData.login).getLocator).toHaveText(AUTH_DATA.CAMPUS_ADM.USERNAME);
    await expect.soft(awardsPage.studentItemGivingInfoButton(userData.login).getLocator).toHaveText(badgeData.name);
  });

  test('#ID-118474 Отфильтровать записи', async ({ awardsPage, apiHelper }) => {
    const stageData = await apiHelper.businessAdmin.getStageById(stageGroupData.stage.toString());

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterAdditionalButton.click();
    await expect(awardsPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await awardsPage.classFilterDropdown.chooseOption(stageGroupData.name);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.courseFilterDropdown.chooseOption(stageData.name);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    // TODO Разобраться с трайбами
    // await awardsPage.tribeFilterDropdown.chooseOption('Имя трайба');
    // await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.base.filterResetButton.click();
    await expect(awardsPage.base.filterActiveIconBlock.getLocator).toBeHidden();
  });

  test.fail('#ID-118492 Выбрать badge. Найти запись [https://jira.21-school.ru/browse/PFE-859]', async ({ awardsPage, apiHelper }) => {
    const notExistName = GeneratorHelper.productName() + GeneratorHelper.numberStr(2);
    const badgesKindData = await apiHelper.gamification.getBadgeKinds();
    const badgeKindData = DataHelper.getRandomElement(badgesKindData);

    const badgeModel = new BadgeAwardInputModelRequest({ badgeKindId: badgeKindData.id });
    const badgeData = await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.footerRewardButton.click();
    await expect(awardsPage.rewardModal.rewardParticipantsHeaderBlock.getLocator).toBeVisible();

    await awardsPage.rewardModal.tabBadgesButton.click();
    await expect(awardsPage.rewardModal.giveCurrencyButton.getLocator).toBeDisabled();

    await awardsPage.rewardModal.selectBadgeButton.click();
    await expect(awardsPage.rewardModal.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeVisible();

    await awardsPage.rewardModal.selectBadgeDrawer.searchFiled.fill(badgeData.name);
    await expect(awardsPage.rewardModal.selectBadgeDrawer.itemBlock(badgeData.name).getLocator).toBeVisible();

    await awardsPage.rewardModal.selectBadgeDrawer.searchFiled.fill(notExistName);
    await expect(awardsPage.rewardModal.selectBadgeDrawer.emptyResultBlock.getLocator).toBeVisible();
  });
});
