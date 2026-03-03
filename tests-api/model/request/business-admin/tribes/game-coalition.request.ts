import { CommonHelper, GeneratorHelper } from '@utils/helpers';
import { GameCoalitionInputV3 } from '@utils/graphql/generated/schema.generated';

export class GameCoalitionRequest {
  name: string;
  stageId: number;
  color: string;
  avatarUrl: string;
  masterUserId: string;
  masterAvatarId: number;
  coalitionBackgroundId: number;

  constructor(
    input: Partial<GameCoalitionInputV3> & { stageId: number; masterUserId: string; coalitionBackgroundId: number; masterAvatarId: number },
  ) {
    this.stageId = input.stageId;
    this.masterUserId = input.masterUserId;
    this.masterAvatarId = input.masterAvatarId;
    this.coalitionBackgroundId = input.coalitionBackgroundId;
    this.color = input.color ?? GeneratorHelper.colorRgb();
    this.avatarUrl = input.avatarUrl ?? GeneratorHelper.url();
    this.name = input.name ?? CommonHelper.getUnique(GeneratorHelper.jobTitle());
  }
}
