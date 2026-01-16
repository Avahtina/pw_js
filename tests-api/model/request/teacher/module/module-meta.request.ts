import * as schema from '../../../../../utils/graphql/generated/schema.generated';
import { CommonHelper, GeneratorHelper } from '../../../../../utils/helpers';

export class ModuleMetaRequest {
  title: string;
  idea: string;
  subjectId: string;
  problem: string;
  landingTemplateId: string;
  mandatory: boolean;
  stageId: number;
  duration: number;
  scope: schema.ScopeForSet;
  moduleType: schema.ModuleType;
  executionType: schema.ModuleExecutionType;

  constructor(input: Partial<schema.StudyModuleMetaInput> = {}) {
    this.title = input.title ?? CommonHelper.getUnique(GeneratorHelper.productName());
    this.idea = input.idea ?? GeneratorHelper.words(8);
    this.subjectId = input.subjectId ?? '49'; // Используется только предмет «Программирование»
    this.problem = input.problem ?? '1';
    this.landingTemplateId = input.landingTemplateId ?? '1';
    this.stageId = input.stageId ?? 13;
    this.mandatory = input.mandatory ?? true;
    this.moduleType = input.moduleType ?? schema.ModuleType.PMO_SIMPLE;
    this.duration = input.duration ?? GeneratorHelper.rangeNumber(1, 24);
    this.executionType = input.executionType ?? schema.ModuleExecutionType.INDIVIDUAL;
    this.scope = input.scope ?? {
      code: schema.ScopeEnum.GLOBAL,
      users: [],
      schools: [],
    };
  }
}
