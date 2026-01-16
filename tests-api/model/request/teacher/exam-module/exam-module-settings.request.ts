import { CommonHelper, GeneratorHelper } from '../../../../../utils/helpers';
import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class ExamModuleSettingsRequest {
  goalId: string;
  goalName: string;
  idea: string;
  subjectId: string;
  stageId: string;
  laboriousness: number;
  scope: schema.ScopeEnum;
  contentType: schema.ModuleType;
  executionType: schema.ModuleExecutionType;

  constructor(input: Partial<schema.ExamModuleSettingsInput> & { stageId: string }) {
    this.stageId = input.stageId;
    this.goalId = input.goalId ?? '';
    this.goalName = input.goalName ?? CommonHelper.getUnique(GeneratorHelper.productName());
    this.contentType = input.contentType ?? schema.ModuleType.PMO_SIMPLE;
    this.executionType = input.executionType ?? schema.ModuleExecutionType.EXAM;
    this.idea = input.idea ?? GeneratorHelper.words(8);
    this.subjectId = input.subjectId ?? '49'; // Используется только предмет «Программирование»
    this.laboriousness = input.laboriousness ?? GeneratorHelper.rangeNumber(1, 24);
    this.scope = input.scope ?? schema.ScopeEnum.PRIVATE;
  }
}
