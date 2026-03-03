import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import { ROLES } from '@utils/graphql/generated/schema.generated';
import { GameCoalitionRequest, GameTournamentRequest } from '@api/model/request';
import { DataHelper, GeneratorHelper } from '@utils/helpers';

// const toastMessage = { remove: 'Турнир успешно удален!' };

let userData: { userId: string; login: string };
let tournamentData: { id: string; name: string };

let backgroundData: { id: number; smallImg: string };
let avatarData: { id: number; imgUrl: string };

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
  });

  /**
   * Не допускается одновременное проведение двух турниров на одном курсе
   */
  test.afterEach(async ({ apiHelper }) => {
    await apiHelper.businessAdmin.deleteGameTournament(tournamentData.id);
  });

  test('#ID-118511 Отфильтровать записи в списке', async ({ tournamentsPage, apiHelper }) => {
    const notExistName = GeneratorHelper.productName() + GeneratorHelper.numberStr(2);
    const stagesData = await apiHelper.businessAdmin.getStagesWithNames();
    const stageData = DataHelper.getRandomElement(stagesData);

    const tribeModel1 = new GameCoalitionRequest({
      masterUserId: userData.userId,
      stageId: Number(stageData.id),
      coalitionBackgroundId: backgroundData.id,
      masterAvatarId: avatarData.id,
    });
    const tribeData1 = await apiHelper.businessAdmin.saveGameCoalitionV3(tribeModel1);

    const tribeModel2 = new GameCoalitionRequest({
      masterUserId: userData.userId,
      stageId: Number(stageData.id),
      coalitionBackgroundId: backgroundData.id,
      masterAvatarId: avatarData.id,
    });
    const tribeData2 = await apiHelper.businessAdmin.saveGameCoalitionV3(tribeModel2);

    const tournamentModel = new GameTournamentRequest({ stageId: stageData.id, gameCoalitionIds: [tribeData1.id, tribeData2.id] });
    tournamentData = await apiHelper.businessAdmin.saveGameTournament(tournamentModel);

    await tournamentsPage.openGamificationTournaments();
    await expect(tournamentsPage.tournamentListBlock.getLocator).toBeVisible();

    await tournamentsPage.base.filterSearchBarField.fill(tournamentData.name);
    await expect(tournamentsPage.tournamentItemBlock(tournamentData.name).getLocator).toBeVisible();

    await tournamentsPage.base.filterAdditionalButton.click();
    await expect(tournamentsPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await tournamentsPage.stageFilterSelect.chooseOption(stageData.name);
    await expect(tournamentsPage.tournamentItemBlock(tournamentData.name).getLocator).toBeVisible();

    await tournamentsPage.base.filterSearchBarField.fill(notExistName);
    await expect(tournamentsPage.base.emptyResultTitleBlock.getLocator).toBeVisible();
  });
});
