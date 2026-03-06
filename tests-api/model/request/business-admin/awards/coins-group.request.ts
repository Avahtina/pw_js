import { GeneratorHelper } from '@utils/helpers';

interface CoinsGroupTransactionModel {
  login: string;
  stageGroupId: string;
  comment: string;
  transactionAmount: number;
}

export class CoinsGroupTransactionRequest {
  login: string;
  stageGroupId: string;
  comment: string;
  transactionAmount: number;

  constructor(input: Partial<CoinsGroupTransactionModel> = {}) {
    this.login = input.login ?? '';
    this.stageGroupId = input.stageGroupId ?? '';
    this.comment = input.comment ?? GeneratorHelper.words(4);
    this.transactionAmount = input.transactionAmount ?? GeneratorHelper.rangeNumber(1, 100);
  }
}
