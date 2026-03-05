import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';
import xlsx from 'xlsx';

import ENV from '@utils/ENV';
import { DateEnum } from '@utils/enums';
import { CommonHelper, DataHelper, GeneratorHelper } from '@utils/helpers';

import * as Model from '@api/model/request';
import { ROLES, TimeStatus } from '@utils/graphql/generated/schema.generated';

let avatarData: { id: number; imgUrl: string };
let backgroundData: { id: number; smallImg: string };

let stageData: { id: string; name: string };
let tribesData: { id: string; name: string }[];
let userData: { userId: string; login: string };

test.describe('Администратор кампуса → Геймификация → Турниры', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    userData = DataHelper.getRandomElement(usersData);

    const backgroundsData = await apiHelper.dictionary.getCoalitionBackgrounds();
    backgroundData = DataHelper.getRandomElement(backgroundsData);

    const masterAvatarsData = await apiHelper.dictionary.getCoalitionMasterAvatars();
    avatarData = DataHelper.getRandomElement(masterAvatarsData);

    const stagesData = await apiHelper.businessAdmin.getStagesWithNames();
    stageData = DataHelper.getRandomElement(stagesData);

    tribesData = await Promise.all(
      Array.from({ length: 2 }, async () => {
        const tribeModel = new Model.GameCoalitionRequest({
          masterUserId: userData.userId,
          stageId: Number(stageData.id),
          coalitionBackgroundId: backgroundData.id,
          masterAvatarId: avatarData.id,
        });

        return apiHelper.businessAdmin.saveGameCoalitionV3(tribeModel);
      }),
    );
  });

  /**
   * Не допускается одновременное проведение двух турниров на одной параллели
   * В связи с этим необходимо чистка записей, так как мы не можем создавать параллели
   */
  test.afterEach(async ({ apiHelper }) => {
    const timeStatuses = [TimeStatus.UPCOMING, TimeStatus.ONGOING];

    for (const status of timeStatuses) {
      const tournamentsData = await apiHelper.businessAdmin.getSchoolGameTournamentsV2(status);
      await Promise.all(tournamentsData.map((item) => apiHelper.businessAdmin.deleteGameTournament(item.id)));
    }
  });

  test('#ID-118511 Отфильтровать записи в списке', async ({ tournamentsPage, apiHelper }) => {
    const notExistName = GeneratorHelper.productName() + GeneratorHelper.numberStr(2);
    const tournamentModel = new Model.GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
    const tournamentData = await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentListBlock.getLocator).toBeVisible();

    await tournamentsPage.base.filterSearchBarField.fill(tournamentData.name);
    await expect(tournamentsPage.tournamentBlock(tournamentData.name).getLocator).toBeVisible();

    await tournamentsPage.base.filterAdditionalButton.click();
    await expect(tournamentsPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await tournamentsPage.stageFilterSelect.chooseOption(stageData.name);
    await expect(tournamentsPage.tournamentBlock(tournamentData.name).getLocator).toBeVisible();

    await tournamentsPage.base.filterSearchBarField.fill(notExistName);
    await expect(tournamentsPage.base.emptyResultTitleBlock.getLocator).toBeVisible();
  });

  test('#ID-118541 Удалить запись', async ({ tournamentsPage, apiHelper }) => {
    const tournamentModel = new Model.GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
    const tournamentData = await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();
    await expect(tournamentsPage.tournamentBlock(tournamentData.name).getLocator).toBeVisible();

    await tournamentsPage.tournamentActionButton(tournamentData.name).chooseOption('Удалить');
    await expect(tournamentsPage.modal.deleteTournamentHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.modal.yesDeleteButton.click();
    await expect(tournamentsPage.base.toastBlock('Турнир успешно удален!').getLocator).toBeVisible();
    await expect(tournamentsPage.tournamentBlock(tournamentData.name).getLocator).toBeHidden();
  });

  test('#ID-118514 Выгрузить логины у завершенного турнира', async ({ tournamentsPage, apiHelper }) => {
    const startDate = GeneratorHelper.date().toISOString();
    const tournamentModel = new Model.GameTournamentRequest({
      stageId: stageData.id,
      gameCoalitionIds: [tribesData[0].id, tribesData[1].id],
      timeStart: startDate,
    });
    const tournamentData = await apiHelper.businessAdmin.saveGameTournament(tournamentModel);
    await apiHelper.businessAdmin.closeTournament(tournamentData.id);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.tabButton('Завершенные').click();
    await expect(tournamentsPage.tournamentBlock(tournamentModel.name).getLocator).toBeVisible();

    const [download] = await Promise.all([
      tournamentsPage.page.waitForEvent('download'),
      tournamentsPage.tournamentUploadLoginsButton(tournamentModel.name).click(),
    ]);
    await expect(tournamentsPage.base.toastBlock('Отчет успешно скачен!').getLocator).toBeVisible();

    const workbook = xlsx.readFile(await download.path());
    const data = xlsx.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[workbook.SheetNames[0]]);

    const tribeNames = data.map((row) => (row['Название трайба'] as string) ?? '');
    expect.soft(tribeNames, 'Проверка наличия «Трайба» в отчёте').toEqual([tribesData[0].name, tribesData[1].name]);
  });

  test('#ID-118516 Создание турнира. Добавить запись', async ({ tournamentsPage, tournamentsSetPage, apiHelper }) => {
    const tournamentModel = new Model.GameTournamentRequest();
    let startDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeStart), DateEnum.ddMMyyyy_HHmm);
    let endDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeEnd), DateEnum.ddMMyyyy_HHmm);

    const badgesKindData = await apiHelper.gamification.getBadgeKinds();
    const badgeKindData = DataHelper.getRandomElement(badgesKindData);

    const badgeModel = new Model.BadgeAwardInputModelRequest({ badgeKindId: badgeKindData.id });
    const badgeData = await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

    const awardSetting = new Model.TournamentAwardSettingRequest();
    const memberSetting = new Model.TournamentAwardSettingRequest();

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.createTournamentButton.click();
    await expect(tournamentsSetPage.createTournamentHeaderBlock.getLocator).toBeVisible();
    await expect(tournamentsSetPage.createTournamentButton.getLocator).toBeDisabled();

    await tournamentsSetPage.tournamentNameField.fill(tournamentModel.name);
    await tournamentsSetPage.stageDropdown.chooseOption(stageData.name);
    await tournamentsSetPage.startDateField.fill(startDateFormat);
    await tournamentsSetPage.endDateField.fill(endDateFormat);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[1].name);

    await tournamentsSetPage.rewardTribesSwitch.click();
    await expect(tournamentsSetPage.rewardPlaceField.getLocator).toBeVisible();

    await tournamentsSetPage.rewardPlaceField.fill(awardSetting.coalitionPlace.toString());
    await tournamentsSetPage.rewardIsCoinsCoinsSwitch.click();
    await expect(tournamentsSetPage.rewardCoinsField.getLocator).toBeVisible();

    await tournamentsSetPage.rewardCoinsField.fill(awardSetting.coins.toString());
    await tournamentsSetPage.rewardIsBadgeSwitch.click();
    await expect(tournamentsSetPage.rewardAddBadgeButton.getLocator).toBeVisible();

    await tournamentsSetPage.rewardAddBadgeButton.click();
    await expect(tournamentsSetPage.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeVisible();

    await tournamentsSetPage.selectBadgeDrawer.searchFiled.fill(badgeData.name);
    await expect(tournamentsSetPage.selectBadgeDrawer.itemBlock(badgeData.name).getLocator).toBeVisible();

    await tournamentsSetPage.selectBadgeDrawer.itemCheckbox(badgeData.name).click();
    await expect(tournamentsSetPage.selectBadgeDrawer.selectButton.getLocator).toBeEnabled();

    await tournamentsSetPage.selectBadgeDrawer.selectButton.click();
    await expect(tournamentsSetPage.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeHidden();

    await tournamentsSetPage.rewardMembersInTribeSwitch.click();
    await expect(tournamentsSetPage.rewardMemberPlaceField.getLocator).toBeVisible();

    await tournamentsSetPage.rewardMemberPlaceField.fill(memberSetting.coalitionPlace.toString());
    await tournamentsSetPage.rewardMemberIsCoinsCoinsSwitch.click();
    await expect(tournamentsSetPage.rewardMemberCoinsField.getLocator).toBeVisible();

    await tournamentsSetPage.rewardMemberCoinsField.fill(memberSetting.coins.toString());
    await tournamentsSetPage.rewardMemberIsBadgeSwitch.click();
    await expect(tournamentsSetPage.rewardMemberAddBadgeButton.getLocator).toBeVisible();

    await tournamentsSetPage.rewardMemberAddBadgeButton.click();
    await expect(tournamentsSetPage.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeVisible();

    await tournamentsSetPage.selectBadgeDrawer.searchFiled.fill(badgeData.name);
    await expect(tournamentsSetPage.selectBadgeDrawer.itemBlock(badgeData.name).getLocator).toBeVisible();

    await tournamentsSetPage.selectBadgeDrawer.itemCheckbox(badgeData.name).click();
    await expect(tournamentsSetPage.selectBadgeDrawer.selectButton.getLocator).toBeEnabled();

    await tournamentsSetPage.selectBadgeDrawer.selectButton.click();
    await expect(tournamentsSetPage.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeHidden();
    await expect(tournamentsSetPage.createTournamentButton.getLocator).toBeEnabled();

    await tournamentsSetPage.createTournamentButton.click();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();
    await expect(tournamentsPage.base.toastBlock('Турнир успешно создан!').getLocator).toBeVisible();

    startDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeStart), DateEnum.ddMMyyyyHHmm);
    endDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeEnd), DateEnum.ddMMyyyyHHmm);

    await expect(tournamentsPage.tournamentBlock(tournamentModel.name).getLocator).toBeVisible();
    await expect.soft(tournamentsPage.tournamentNameButton(tournamentModel.name).getLocator).toHaveText(tournamentModel.name);
    await expect.soft(tournamentsPage.tournamentStartTimeBlock(tournamentModel.name).getLocator).toHaveText(startDateFormat);
    await expect.soft(tournamentsPage.tournamentEndTimeBlock(tournamentModel.name).getLocator).toHaveText(endDateFormat);
    await expect.soft(tournamentsPage.tournamentStageNameBlock(tournamentModel.name).getLocator).toHaveText(stageData.name);
  });

  test('#ID-118524 Создание турнира. Добавить запись с существующим наименованием', async ({ tournamentsPage, tournamentsSetPage, apiHelper }) => {
    const tournamentModel = new Model.GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
    const tournamentData = await apiHelper.businessAdmin.saveGameTournament(tournamentModel);
    const warningMessage = `Попытка задать турниру уже занятое название в кампусе '${tournamentData.name}'`;

    const startDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeStart), DateEnum.ddMMyyyy_HHmm);
    const endDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeEnd), DateEnum.ddMMyyyy_HHmm);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.createTournamentButton.click();
    await expect(tournamentsSetPage.createTournamentHeaderBlock.getLocator).toBeVisible();

    await tournamentsSetPage.tournamentNameField.fill(tournamentModel.name);
    await tournamentsSetPage.stageDropdown.chooseOption(stageData.name);
    await tournamentsSetPage.startDateField.fill(startDateFormat);
    await tournamentsSetPage.endDateField.fill(endDateFormat);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[1].name);

    await tournamentsSetPage.createTournamentButton.click();
    await expect(tournamentsPage.base.toastBlock(warningMessage).getLocator).toBeVisible();
    await expect(tournamentsSetPage.createTournamentHeaderBlock.getLocator).toBeVisible();
  });

  test('#ID-118525 Создание турнира. Добавить запись для параллели с турниром', async ({ tournamentsPage, tournamentsSetPage, apiHelper }) => {
    const warningMessage = 'Не допускается одновременное проведение двух турниров на одном курсе';
    const tournamentModel = new Model.GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
    await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    const newTournamentName = GeneratorHelper.productName();
    const startDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeStart), DateEnum.ddMMyyyy_HHmm);
    const endDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeEnd), DateEnum.ddMMyyyy_HHmm);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.createTournamentButton.click();
    await expect(tournamentsSetPage.createTournamentHeaderBlock.getLocator).toBeVisible();

    await tournamentsSetPage.tournamentNameField.fill(newTournamentName);
    await tournamentsSetPage.stageDropdown.chooseOption(stageData.name);
    await tournamentsSetPage.startDateField.fill(startDateFormat);
    await tournamentsSetPage.endDateField.fill(endDateFormat);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[1].name);

    await tournamentsSetPage.createTournamentButton.click();
    await expect(tournamentsPage.base.toastBlock(warningMessage).getLocator).toBeVisible();
    await expect(tournamentsSetPage.createTournamentHeaderBlock.getLocator).toBeVisible();
  });

  test('#ID-118548 Создание турнира. Добавить запись с прошедшей датой начала', async ({ tournamentsPage, tournamentsSetPage }) => {
    const warningMessage = "Ошибка во время создания турнира: 'Нельзя создать турнир с прошедшей датой начала'";
    const tournamentModel = new Model.GameTournamentRequest();

    const startDateFormat = CommonHelper.getDateInFormat(GeneratorHelper.date({ hours: -1 }), DateEnum.ddMMyyyy_HHmm);
    const endDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeEnd), DateEnum.ddMMyyyy_HHmm);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.createTournamentButton.click();
    await expect(tournamentsSetPage.createTournamentHeaderBlock.getLocator).toBeVisible();

    await tournamentsSetPage.tournamentNameField.fill(tournamentModel.name);
    await tournamentsSetPage.stageDropdown.chooseOption(stageData.name);
    await tournamentsSetPage.startDateField.fill(startDateFormat);
    await tournamentsSetPage.endDateField.fill(endDateFormat);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[1].name);

    await tournamentsSetPage.createTournamentButton.click();
    await expect(tournamentsPage.base.toastBlock(warningMessage).getLocator).toBeVisible();
    await expect(tournamentsSetPage.createTournamentHeaderBlock.getLocator).toBeVisible();
  });

  test.fail(
    '#ID-118516 Создание турнира. Выбрать badge. Найти запись [https://jira.21-school.ru/browse/PFE-859]',
    async ({ tournamentsPage, tournamentsSetPage, apiHelper }) => {
      const notExistName = GeneratorHelper.productName() + GeneratorHelper.numberStr(2);
      const badgesKindData = await apiHelper.gamification.getBadgeKinds();
      const badgeKindData = DataHelper.getRandomElement(badgesKindData);

      const badgeModel = new Model.BadgeAwardInputModelRequest({ badgeKindId: badgeKindData.id });
      const badgeData = await apiHelper.award.createBadgeAward(badgeModel, ENV.PLATFORM_ORG_UNIT_ID);

      await tournamentsPage.openGamificationTournaments();
      await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

      await tournamentsPage.createTournamentButton.click();
      await expect(tournamentsSetPage.createTournamentHeaderBlock.getLocator).toBeVisible();

      await tournamentsSetPage.rewardTribesSwitch.click();
      await expect(tournamentsSetPage.rewardIsBadgeSwitch.getLocator).toBeVisible();

      await tournamentsSetPage.rewardIsBadgeSwitch.click();
      await expect(tournamentsSetPage.rewardAddBadgeButton.getLocator).toBeVisible();

      await tournamentsSetPage.rewardAddBadgeButton.click();
      await expect(tournamentsSetPage.selectBadgeDrawer.selectBadgeHeaderBlock.getLocator).toBeVisible();

      await tournamentsSetPage.selectBadgeDrawer.searchFiled.fill(badgeData.name);
      await expect(tournamentsSetPage.selectBadgeDrawer.itemBlock(badgeData.name).getLocator).toBeVisible();

      await tournamentsSetPage.selectBadgeDrawer.searchFiled.fill(notExistName);
      await expect(tournamentsSetPage.selectBadgeDrawer.emptyResultBlock.getLocator).toBeVisible();
    },
  );

  test('#ID-118542 Редактирование турнира. Отредактировать запись', async ({ tournamentsPage, tournamentsSetPage, apiHelper }) => {
    const tournamentModel = new Model.GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
    const tournamentData = await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    const stagesData = await apiHelper.businessAdmin.getStagesWithNames();
    const filterStageData = DataHelper.getAllExceptByProperty(stagesData, 'id', stageData.id);
    stageData = DataHelper.getRandomElement(filterStageData);

    tribesData = await Promise.all(
      Array.from({ length: 2 }, async () => {
        const tribeModel = new Model.GameCoalitionRequest({
          masterUserId: userData.userId,
          stageId: Number(stageData.id),
          coalitionBackgroundId: backgroundData.id,
          masterAvatarId: avatarData.id,
        });

        return apiHelper.businessAdmin.saveGameCoalitionV3(tribeModel);
      }),
    );
    const newTournamentModel = new Model.GameTournamentRequest();

    let startDateFormat = CommonHelper.getDateInFormat(new Date(newTournamentModel.timeStart), DateEnum.ddMMyyyy_HHmm);
    let endDateFormat = CommonHelper.getDateInFormat(new Date(newTournamentModel.timeEnd), DateEnum.ddMMyyyy_HHmm);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.tournamentActionButton(tournamentData.name).chooseOption('Редактировать');
    await expect(tournamentsSetPage.editTournamentHeaderBlock.getLocator).toBeVisible();

    await tournamentsSetPage.tournamentNameField.fill(newTournamentModel.name);
    await tournamentsSetPage.stageDropdown.chooseOption(stageData.name);
    await tournamentsSetPage.startDateField.fill(startDateFormat);
    await tournamentsSetPage.endDateField.fill(endDateFormat);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.fillAndChooseOption(tribesData[1].name);

    await tournamentsSetPage.base.saveButton.click();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();
    await expect(tournamentsPage.base.toastBlock('Турнир успешно изменен!').getLocator).toBeVisible();

    startDateFormat = CommonHelper.getDateInFormat(new Date(newTournamentModel.timeStart), DateEnum.ddMMyyyyHHmm);
    endDateFormat = CommonHelper.getDateInFormat(new Date(newTournamentModel.timeEnd), DateEnum.ddMMyyyyHHmm);

    await expect(tournamentsPage.tournamentBlock(newTournamentModel.name).getLocator).toBeVisible();
    await expect.soft(tournamentsPage.tournamentNameButton(newTournamentModel.name).getLocator).toHaveText(newTournamentModel.name);
    await expect.soft(tournamentsPage.tournamentStartTimeBlock(newTournamentModel.name).getLocator).toHaveText(startDateFormat);
    await expect.soft(tournamentsPage.tournamentEndTimeBlock(newTournamentModel.name).getLocator).toHaveText(endDateFormat);
    await expect.soft(tournamentsPage.tournamentStageNameBlock(newTournamentModel.name).getLocator).toHaveText(stageData.name);
  });

  test('#ID-118522 Карточка турнира. Завершить текущий турнир', async ({ tournamentsPage, tournamentsCardPage, apiHelper }) => {
    const startDate = GeneratorHelper.date().toISOString();
    const tournamentModel = new Model.GameTournamentRequest({
      timeStart: startDate,
      stageId: stageData.id,
      gameCoalitionIds: [tribesData[0].id, tribesData[1].id],
    });
    await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.tabButton('Текущие').click();
    await expect(tournamentsPage.tournamentBlock(tournamentModel.name).getLocator).toBeVisible();

    await tournamentsPage.tournamentNameButton(tournamentModel.name).click();
    await expect(tournamentsCardPage.base.pageHeaderBlock(tournamentModel.name).getLocator).toBeVisible();

    await tournamentsCardPage.endTournamentButton.click();
    await expect(tournamentsCardPage.modal.endTournamentHeaderBlock.getLocator).toBeVisible();

    await tournamentsCardPage.modal.yesCompleteButton.click();
    await expect(tournamentsCardPage.base.toastBlock('Турнир успешно завершен!').getLocator).toBeVisible();
    await expect.soft(tournamentsCardPage.changeTribePointsButton.getLocator, 'Завершенный турнир нельзя изменить').toBeDisabled();
    await expect.soft(tournamentsCardPage.endTournamentButton.getLocator, 'Завершенный турнир нельзя завершить').toBeDisabled();
  });

  test('#ID-118526 Карточка турнира. Изменить и завершить предстоящий турнир', async ({ tournamentsPage, tournamentsCardPage, apiHelper }) => {
    const tournamentModel = new Model.GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
    await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();
    await expect(tournamentsPage.tournamentBlock(tournamentModel.name).getLocator).toBeVisible();

    await tournamentsPage.tournamentNameButton(tournamentModel.name).click();
    await expect(tournamentsCardPage.base.pageHeaderBlock(tournamentModel.name).getLocator).toBeVisible();

    await expect(tournamentsCardPage.changeTribePointsButton.getLocator, 'Предстоящий турнир нельзя изменить').toBeDisabled();
    await expect(tournamentsCardPage.endTournamentButton.getLocator, 'Предстоящий турнир нельзя завершить').toBeDisabled();
  });
});
