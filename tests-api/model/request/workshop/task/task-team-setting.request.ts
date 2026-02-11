import * as schema from '../../../../../utils/graphql/generated/schema.generated';
import { GeneratorHelper } from '../../../../../utils/helpers';

export class TaskTeamSettingRequest {
  location: schema.LocationEnum;
  teamCreateOption: schema.TeamCreateOptionEnum;
  minAmountMember: number;
  maxAmountMember: number;
  enableSurrenderTeam: boolean;
  durationAutoDisbandment: number;

  constructor(input: Partial<schema.TeamSettingTaskInput> = {}) {
    this.location = input.location ?? schema.LocationEnum.STAGE;
    this.enableSurrenderTeam = input.enableSurrenderTeam ?? true;
    this.durationAutoDisbandment = input.durationAutoDisbandment ?? GeneratorHelper.rangeNumber(0, 10);
    this.teamCreateOption = input.teamCreateOption ?? schema.TeamCreateOptionEnum.RANDOM;
    this.minAmountMember = input.minAmountMember ?? GeneratorHelper.rangeNumber(2, 8);
    this.maxAmountMember = input.maxAmountMember ?? GeneratorHelper.rangeNumber(9, 15);
  }
}
