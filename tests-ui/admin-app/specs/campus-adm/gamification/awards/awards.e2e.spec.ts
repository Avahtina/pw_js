import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import ENV from '@utils/ENV';
import { DateEnum } from '@utils/enums';
import { ROLES } from '@utils/graphql/generated/schema.generated';

import { BadgeAwardInputModelRequest, CoinsGroupTransactionRequest } from '@api/model/request';
import { CommonHelper, DataHelper, GeneratorHelper } from '@utils/helpers';

const toastMessage = 'Операция совершена';

test.describe('Администратор кампуса → Геймификация → Награждение', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);
  });

  test('#ID-118471 Найти запись', async ({ awardsPage, apiHelper }) => {
    const notExistName = GeneratorHelper.productName();
    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(notExistName);
    await expect(awardsPage.base.emptyResultTitleBlock.getLocator).toBeVisible();
  });

  test('#ID-118476 Перейти в профиль участника', async ({ awardsPage, profilePage, apiHelper }) => {
    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.studentItemLoginButton(userData.login).click();
    await expect(profilePage.profileHeaderBlock(userData.login).getLocator).toBeVisible();
  });

  test('#ID-118477 Наградить участников «Coins» валютой', async ({ awardsPage, apiHelper }) => {
    const coinGroupData = new CoinsGroupTransactionRequest();
    const currentDateFormat = CommonHelper.getDateInFormat(GeneratorHelper.date(), DateEnum.ddMMyyyy);

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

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

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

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

  test('#ID-118484 Награждение по списку. Выдать награду «Coins» участникам', async ({ awardsPage, apiHelper }) => {
    const coinGroupData = new CoinsGroupTransactionRequest();
    const currentDateFormat = CommonHelper.getDateInFormat(GeneratorHelper.date(), DateEnum.ddMMyyyy);

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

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

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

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
});
