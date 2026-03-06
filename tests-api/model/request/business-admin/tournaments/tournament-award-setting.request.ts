import { GeneratorHelper } from '@utils/helpers';
import { TournamentAwardSetting } from '@utils/graphql/generated/schema.generated';

export class TournamentAwardSettingRequest {
  awardId: string | null;
  coins: number;
  coalitionPlace: number;
  memberAwards: TournamentAwardSetting[];

  constructor(input: Partial<TournamentAwardSetting> = {}) {
    this.awardId = input.awardId ?? '';
    this.coins = input.coins ?? GeneratorHelper.rangeNumber(1, 10000);
    this.coalitionPlace = input.coalitionPlace ?? GeneratorHelper.rangeNumber(1, 10000);
    this.memberAwards = input.memberAwards ?? [];
  }
}
