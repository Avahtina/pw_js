import { GeneratorHelper } from '../../../../../utils/helpers';

export class AwardsGiveBadgeByLoginsModelRequest {
  awardId: string;
  logins: string[];
  comment: string;

  constructor(input: { awardId: string; comment?: string; logins: string[] | null }) {
    this.logins = input.logins ?? [GeneratorHelper.companyName()];
    this.awardId = input.awardId ?? GeneratorHelper.rangeNumber(1, 3);
    this.comment = input.comment ?? GeneratorHelper.middleName();
  }
}
