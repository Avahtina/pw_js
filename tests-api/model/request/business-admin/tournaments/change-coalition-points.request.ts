import { GeneratorHelper } from '@utils/helpers';
import { ChangeCoalitionPointsInput } from '@utils/graphql/generated/schema.generated';

export class ChangeCoalitionPointsRequest {
  coalitionTournamentId: string;
  delta: number;
  reasonDescription: string;

  constructor(input: Partial<ChangeCoalitionPointsInput> = {}) {
    this.coalitionTournamentId = input.coalitionTournamentId ?? '';
    this.delta = input.delta ?? GeneratorHelper.rangeNumber(1, 9999);
    this.reasonDescription = input.reasonDescription ?? GeneratorHelper.paragraph();
  }
}
