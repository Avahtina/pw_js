import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import { ROLES, TimeStatus } from '@utils/graphql/generated/schema.generated';
import { GameCoalitionRequest, GameTournamentRequest } from '@api/model/request';
import { CommonHelper, DataHelper, GeneratorHelper } from '@utils/helpers';
import { DateEnum } from '@utils/enums';

const toastMessage = { remove: 'Турнир успешно удален!', add: 'Турнир успешно создан!' };

let backgroundData: { id: number; smallImg: string };
let userData: { userId: string; login: string };
let avatarData: { id: number; imgUrl: string };

let stageData: { id: string; name: string };
let tribesData: { id: string; name: string }[];

test.describe('Администратор кампуса → Геймификация → Турниры', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    const stageGroupsData = await apiHelper.businessAdmin.getStageGroups();
    const filterStageGroupsData = stageGroupsData.filter((stage) => stage.studentNumber > 0 && stage.classSubjects.length > 0);
    const stageGroupData = DataHelper.getRandomElement(filterStageGroupsData);

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT], filterStageGroups: [stageGroupData.id] });
    userData = DataHelper.getRandomElement(usersData);

    const backgroundsData = await apiHelper.dictionary.getCoalitionBackgrounds();
    backgroundData = DataHelper.getRandomElement(backgroundsData);

    const masterAvatarsData = await apiHelper.dictionary.getCoalitionMasterAvatars();
    avatarData = DataHelper.getRandomElement(masterAvatarsData);

    const stagesData = await apiHelper.businessAdmin.getStagesWithNames();
    stageData = DataHelper.getRandomElement(stagesData);

    tribesData = await Promise.all(
      Array.from({ length: 2 }, async () => {
        const tribeModel = new GameCoalitionRequest({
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
    const tournamentModel = new GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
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
    const tournamentModel = new GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
    const tournamentData = await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();
    await expect(tournamentsPage.tournamentBlock(tournamentData.name).getLocator).toBeVisible();

    await tournamentsPage.tournamentActionButton(tournamentData.name).chooseOption('Удалить');
    await expect(tournamentsPage.modal.deleteTournamentHeaderBlock.getLocator).toBeVisible();

    await tournamentsPage.modal.yesDeleteButton.click();
    await expect(tournamentsPage.base.toastBlock(toastMessage.remove).getLocator).toBeVisible();
    await expect(tournamentsPage.tournamentBlock(tournamentData.name).getLocator).toBeHidden();
  });

  test('#ID-118516 Создание турнира. Добавить запись', async ({ tournamentsPage, tournamentsSetPage }) => {
    const tournamentModel = new GameTournamentRequest();
    let startDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeStart), DateEnum.ddMMyyyy_HHmm);
    let endDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeEnd), DateEnum.ddMMyyyy_HHmm);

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
    await expect(tournamentsSetPage.createTournamentButton.getLocator).toBeEnabled();

    await tournamentsSetPage.createTournamentButton.click();
    await expect(tournamentsPage.tournamentsHeaderBlock.getLocator).toBeVisible();
    await expect(tournamentsPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    startDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeStart), DateEnum.ddMMyyyyHHmm);
    endDateFormat = CommonHelper.getDateInFormat(new Date(tournamentModel.timeEnd), DateEnum.ddMMyyyyHHmm);

    await expect(tournamentsPage.tournamentBlock(tournamentModel.name).getLocator).toBeVisible();
    await expect.soft(tournamentsPage.tournamentNameBlock(tournamentModel.name).getLocator).toHaveText(tournamentModel.name);
    await expect.soft(tournamentsPage.tournamentStartTimeBlock(tournamentModel.name).getLocator).toHaveText(startDateFormat);
    await expect.soft(tournamentsPage.tournamentEndTimeBlock(tournamentModel.name).getLocator).toHaveText(endDateFormat);
    await expect.soft(tournamentsPage.tournamentStageNameBlock(tournamentModel.name).getLocator).toHaveText(stageData.name);
  });

  test('#ID-118524 Создание турнира. Добавить запись с существующим наименованием', async ({ tournamentsPage, tournamentsSetPage, apiHelper }) => {
    const tournamentModel = new GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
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
    const tournamentModel = new GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribesData[0].id, tribesData[1].id] });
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
});
