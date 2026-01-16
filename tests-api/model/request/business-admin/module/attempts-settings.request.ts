import { GeneratorHelper } from '../../../../../utils/helpers';
import { AttemptCountingFormulaEnum, ModuleAttemptsSettingsInput } from '../../../../../utils/graphql/generated/schema.generated';

export class AttemptsSettingsRequest {
  attemptCountingFormula: AttemptCountingFormulaEnum;
  isUnlimitedAttempts: boolean;
  maxModuleAttempts: number;

  constructor(input: Partial<ModuleAttemptsSettingsInput> = {}) {
    this.isUnlimitedAttempts = input.isUnlimitedAttempts ?? true;
    this.maxModuleAttempts = input.maxModuleAttempts ?? GeneratorHelper.rangeNumber(1, 10);
    this.attemptCountingFormula = input.attemptCountingFormula ?? AttemptCountingFormulaEnum.MAX;
  }
}
