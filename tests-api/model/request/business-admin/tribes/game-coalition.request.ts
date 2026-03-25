import { CommonHelper, GeneratorHelper } from '@utils/helpers';
import { GameCoalitionInputV3 } from '@utils/graphql/generated/schema.generated';

export class GameCoalitionRequest {
  name: string;
  stageId: number;
  color: string;
  avatarUrl: string;
  masterUserId: string;
  masterAvatarId: number | null;
  coalitionBackgroundId: number | null;

  constructor(input: Partial<GameCoalitionInputV3> & { stageId: number; masterUserId: string }) {
    this.stageId = input.stageId;
    this.masterUserId = input.masterUserId;
    this.masterAvatarId = input.masterAvatarId ?? null;
    this.coalitionBackgroundId = input.coalitionBackgroundId ?? null;
    this.color = input.color ?? GeneratorHelper.colorRgb();
    this.avatarUrl = input.avatarUrl ?? GeneratorHelper.url();
    this.name = input.name ?? CommonHelper.getUnique(GeneratorHelper.words(1));
  }
}
