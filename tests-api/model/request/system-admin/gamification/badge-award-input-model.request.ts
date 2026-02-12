import { CommonHelper, GeneratorHelper } from '../../../../../utils/helpers';
import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class BadgeAwardInputModelRequest {
  name: string;
  assignmentIds: number[];
  avatarUrl: string;
  awardBounties: schema.AwardBountyInput[];
  badgeKindId: number;
  pointsToAdd: number;
  description: string;
  coins: number;
  cookies: number;
  experienceValue: number;
  awardConditionId: number;

  constructor(
    input: Partial<schema.BadgeAwardInput> & {
      badgeKindId: number;
    },
  ) {
    // При создании бейджа:
    // для Формата выдачи - Ручная, указывается assignmentIds: [3] (хардкод по умолчанию, если не передан, при создании бейджа);
    // для Формата выдачи - Автоматическая assignmentIds [1];
    this.assignmentIds = input.assignmentIds ?? [3];
    this.avatarUrl = input.avatarUrl ?? GeneratorHelper.url();
    this.awardBounties = input.awardBounties ?? [
      {
        awardLevelId: null,
        coalitionPoints: GeneratorHelper.rangeNumber(1, 1000),
        coins: GeneratorHelper.rangeNumber(1, 15),
        cookies: GeneratorHelper.rangeNumber(1, 15),
        crpValue: GeneratorHelper.rangeNumber(1, 15),
        description: GeneratorHelper.companyName(),
        experienceValue: GeneratorHelper.rangeNumber(1, 15),
        softSkillPowers: [],
      },
    ];
    // При создании бейджа awardConditionId хардкодом равен 1
    this.awardConditionId = input.awardConditionId ?? 1;
    this.badgeKindId = input.badgeKindId;
    this.coins = input.coins ?? GeneratorHelper.rangeNumber(1, 15);
    this.cookies = input.cookies ?? GeneratorHelper.rangeNumber(1, 15);
    this.name = input.name ?? CommonHelper.getUnique(GeneratorHelper.productName());
    this.description = input.description ?? GeneratorHelper.paragraph();
    this.experienceValue = input.experienceValue ?? GeneratorHelper.rangeNumber(1, 4);
    this.pointsToAdd = input.pointsToAdd ?? GeneratorHelper.rangeNumber(1, 100);
  }
}
