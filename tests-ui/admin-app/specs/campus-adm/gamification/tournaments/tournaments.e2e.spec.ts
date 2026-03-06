/* eslint-disable playwright/no-conditional-in-test */
import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import xlsx from 'xlsx';
import ENV from '@utils/ENV';
import { DateEnum } from '@utils/enums';
import * as Model from '@api/model/request';
import { CommonHelper, DataHelper, GeneratorHelper } from '@utils/helpers';
import { ROLES, TimeStatus } from '@utils/graphql/generated/schema.generated';

let stageData: { id: string; name: string };
let tribesData: { id: string; name: string }[];

test.describe('Администратор кампуса → Геймификация → Турниры', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    const backgroundsData = await apiHelper.dictionary.getCoalitionBackgrounds();
    const backgroundData = DataHelper.getRandomElement(backgroundsData);

    const masterAvatarsData = await apiHelper.dictionary.getCoalitionMasterAvatars();
    const avatarData = DataHelper.getRandomElement(masterAvatarsData);

    const academicYearsData = await apiHelper.dictionary.getAcademicYears();
    const stagesData = await apiHelper.businessAdmin.getStagesWithNames(academicYearsData[0].id);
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
    // Удаляем все турниры для всех параллелей в статусе «Предстоящие/Текущие»
    const timeStatuses = [TimeStatus.UPCOMING, TimeStatus.ONGOING];
    for (const status of timeStatuses) {
      const tournaments = await apiHelper.businessAdmin.getSchoolGameTournamentsV2(status);
      await Promise.all(tournaments.filter((t) => t.id).map((t) => apiHelper.businessAdmin.deleteGameTournament(t.id)));
    }

    // Удаляем трайбы созданные в рамках «test.beforeEach»
    for (const item of tribesData) {
      await apiHelper.businessAdmin.deleteGameCoalition(item.id);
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
    await expect(tournamentsPage.tournamentBlock(tournamentData.name).getLocator, 'Проверка наличия записи в списке').toBeVisible();

    await tournamentsPage.base.filterSearchBarField.fill(notExistName);
    await expect(tournamentsPage.base.emptyResultTitleBlock.getLocator, 'Проверка наличия заглушки в списке').toBeVisible();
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
    await expect(tournamentsPage.base.toastBlock('Турнир успешно удален!').getLocator, 'Проверка наличия тоста').toBeVisible();
    await expect(tournamentsPage.tournamentBlock(tournamentData.name).getLocator, 'Проверка отсутствия записи в списке').toBeHidden();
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
    await expect(tournamentsPage.base.toastBlock('Отчет успешно скачен!').getLocator, 'Проверка наличия тоста').toBeVisible();

    const workbook = xlsx.readFile(await download.path());
    const data = xlsx.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[workbook.SheetNames[0]]);

    const tribeNames = data.map((row) => (row['Название трайба'] as string) ?? '');
    expect.soft(tribeNames.sort(), 'Проверка наличия «Трайба» в отчёте').toEqual([tribesData[0].name, tribesData[1].name].sort());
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
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[1].name);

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
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[1].name);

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
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[1].name);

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
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[1].name);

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

    const academicYearsData = await apiHelper.dictionary.getAcademicYears();
    const stagesData = await apiHelper.businessAdmin.getStagesWithNames(academicYearsData[0].id);
    const filterStageData = DataHelper.getAllExceptByProperty(stagesData, 'id', stageData.id);
    stageData = DataHelper.getRandomElement(filterStageData);

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    const backgroundsData = await apiHelper.dictionary.getCoalitionBackgrounds();
    const backgroundData = DataHelper.getRandomElement(backgroundsData);

    const masterAvatarsData = await apiHelper.dictionary.getCoalitionMasterAvatars();
    const avatarData = DataHelper.getRandomElement(masterAvatarsData);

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
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[0].name);
    await tournamentsSetPage.tribesDropdown.chooseOption(tribesData[1].name);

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

  test('#ID-118521 Карточка турнира. Изменение TRP. Отредактировать tribe points', async ({
    tournamentsPage,
    tournamentsCardPage,
    tournamentsCardEditPointsPage,
    apiHelper,
  }) => {
    const format = (n: number): string => {
      const sign = n > 0 ? '+' : '';
      return `${sign}${n.toLocaleString('ru-RU')} TRP`;
    };

    const tournamentModel = new Model.GameTournamentRequest({
      stageId: stageData.id,
      timeStart: GeneratorHelper.date().toISOString(),
      gameCoalitionIds: [tribesData[0].id, tribesData[1].id],
    });
    await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    const tribePointModel1 = new Model.ChangeCoalitionPointsRequest();
    const tribePointModel2 = new Model.ChangeCoalitionPointsRequest();

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.tabButton('Текущие').click();
    await expect(tournamentsPage.tournamentBlock(tournamentModel.name).getLocator).toBeVisible();

    await tournamentsPage.tournamentNameButton(tournamentModel.name).click();
    await expect(tournamentsCardPage.base.pageHeaderBlock(tournamentModel.name).getLocator).toBeVisible();
    await expect.soft(tournamentsCardPage.tribeTotalPointsBlock(tribesData[0].name).getLocator).toHaveText(format(0));
    await expect.soft(tournamentsCardPage.tribeTotalPointsBlock(tribesData[1].name).getLocator).toHaveText(format(0));

    await tournamentsCardPage.changeTribePointsButton.click();
    await expect(tournamentsCardEditPointsPage.editTribePointsHeaderBlock.getLocator).toBeVisible();

    await tournamentsCardEditPointsPage.tribeAddPointsField(tribesData[0].name).fill(tribePointModel1.delta.toString());
    await tournamentsCardEditPointsPage.tribeRemovePointsField(tribesData[0].name).fill(tribePointModel2.delta.toString());
    await tournamentsCardEditPointsPage.tribeCommentField(tribesData[0].name).fill(tribePointModel1.reasonDescription);

    await tournamentsCardEditPointsPage.tribeAddPointsField(tribesData[1].name).fill(tribePointModel2.delta.toString());
    await tournamentsCardEditPointsPage.tribeRemovePointsField(tribesData[1].name).fill(tribePointModel1.delta.toString());
    await tournamentsCardEditPointsPage.tribeCommentField(tribesData[1].name).fill(tribePointModel2.reasonDescription);

    await tournamentsCardEditPointsPage.saveChangesButton.click();
    await expect(tournamentsCardEditPointsPage.modal.changeTribePointsHeaderBlock.getLocator).toBeVisible();

    const delta1 = tribePointModel1.delta - tribePointModel2.delta;
    await expect(tournamentsCardEditPointsPage.modal.tribeDeltaBlock(tribesData[0].name).getLocator).toHaveText(format(delta1));

    const delta2 = tribePointModel2.delta - tribePointModel1.delta;
    await expect(tournamentsCardEditPointsPage.modal.tribeDeltaBlock(tribesData[1].name).getLocator).toHaveText(format(delta2));

    await tournamentsCardEditPointsPage.modal.yesChangeButton.click();
    await expect(tournamentsCardPage.base.pageHeaderBlock(tournamentModel.name).getLocator).toBeVisible();

    await expect.soft(tournamentsCardPage.base.toastBlock('Tribe points обновлены').getLocator).toBeVisible();
    await expect.soft(tournamentsCardPage.tribeTotalPointsBlock(tribesData[0].name).getLocator).toHaveText(`${delta1} TRP`);
    await expect.soft(tournamentsCardPage.tribeTotalPointsBlock(tribesData[1].name).getLocator).toHaveText(`${delta2} TRP`);
  });
});
