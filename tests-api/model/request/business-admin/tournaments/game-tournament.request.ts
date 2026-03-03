import { CommonHelper, GeneratorHelper } from '@utils/helpers';
import { GameTournamentInput, TournamentAwardSettingInput } from '@utils/graphql/generated/schema.generated';

export class GameTournamentRequest {
  name: string;
  stageId: string;
  timeStart: string;
  timeEnd: string;
  gameCoalitionIds: string[];
  tournamentAwardDescription: string;
  awardSettings: TournamentAwardSettingInput[];

  constructor(input: Partial<GameTournamentInput> & { stageId: string; gameCoalitionIds: string[] }) {
    this.stageId = input.stageId;
    this.gameCoalitionIds = input.gameCoalitionIds;
    this.awardSettings = input.awardSettings ?? [];
    this.name = input.name ?? CommonHelper.getUnique(GeneratorHelper.jobTitle());
    this.tournamentAwardDescription = input.tournamentAwardDescription ?? GeneratorHelper.paragraph();
    this.timeStart = input.timeStart ?? GeneratorHelper.date({ day: GeneratorHelper.rangeNumber(1, 10) }).toISOString();
    this.timeEnd = input.timeEnd ?? GeneratorHelper.date({ day: GeneratorHelper.rangeNumber(11, 100), hours: 8 }).toISOString();
  }
}
