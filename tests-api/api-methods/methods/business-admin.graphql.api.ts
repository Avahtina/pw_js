import { GraphQLClient } from '../graphql-client';
import { AttemptCountingFormulaEnum, ModuleAttemptsSettingsInput } from '../../../utils/graphql/generated/schema.generated';

export class BusinessAdminGraphqlApi extends GraphQLClient {
  /**
   * Мутация: SaveModuleAttemptsSettings
   * Описание: Добавить настройки повторного прохождения для проекта
   */
  async saveModuleAttemptsSettings(
    goalId: string,
    moduleAttemptSettings: ModuleAttemptsSettingsInput,
  ): Promise<{
    maxModuleAttempts: number;
    isUnlimitedAttempts: boolean;
    attemptCountingFormula: AttemptCountingFormulaEnum;
  }> {
    return this.mutation((mutation) => {
      const response = mutation.businessAdmin!.saveModuleAttemptsSettings({ goalId, moduleAttemptSettings });
      return {
        maxModuleAttempts: response.maxModuleAttempts!,
        isUnlimitedAttempts: response.isUnlimitedAttempts!,
        attemptCountingFormula: response.attemptCountingFormula!,
      };
    });
  }
}
