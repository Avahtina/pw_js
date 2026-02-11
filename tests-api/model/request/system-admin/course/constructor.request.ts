import * as schema from '../../../../../utils/graphql/generated/schema.generated';
import { DataHelper, GeneratorHelper } from '../../../../../utils/helpers';

/**
 * Модель для формирования группы правил оценки курса/проекта
 */
export class EvaluationRuleGroupRequest {
  logicalOperatorId: schema.LogicalLinkTypeEnum | null;
  rulesInGroup: schema.EvaluationRuleInput[];

  constructor(input: Partial<schema.EvaluationRuleGroupInput> = {}) {
    this.logicalOperatorId = input.logicalOperatorId ?? null;
    this.rulesInGroup = (input.rulesInGroup ?? []).map((rule) => ({
      logicalOperatorId: rule.logicalOperatorId ?? null,
      editable: rule.editable ?? true,
      deletable: rule.deletable ?? true,
      value: {
        fieldId: rule.value?.fieldId ?? '',
        operator: rule.value?.operator ?? '',
        subFieldKey: rule.value?.subFieldKey ?? null,
        value: rule.value?.value ?? [],
      },
    }));
  }
}

export class EvaluationRuleValueRequest {
  fieldId: string;
  operator: string;
  subFieldKey?: string;
  value: [string];

  constructor(input: {
    id: string;
    name?: string;
    valueType?: schema.ClauseValueTypeEnum;
    values?: schema.KeyValue[] | null;
    subFields?: schema.KeyValue[] | null;
    operators?: string[] | null;
  }) {
    this.fieldId = input.id;
    this.value = [DataHelper.getRandomElement(input.values!)?.key ?? `${GeneratorHelper.rangeNumber(1, 100)}`];
    this.operator = DataHelper.getRandomElement(input.operators!);
    this.subFieldKey = DataHelper.getRandomElement(input.subFields!)?.key ?? undefined;
  }
}
