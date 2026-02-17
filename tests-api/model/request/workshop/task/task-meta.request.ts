import * as schema from '../../../../../utils/graphql/generated/schema.generated';
import { CommonHelper, GeneratorHelper } from '../../../../../utils/helpers';

export class TaskMetaRequest {
  type: schema.TaskTypeEnum;
  checkType: schema.TaskCheckEnum;
  unlimitedAttempts: boolean;
  author: string;
  links: string;
  softSkillTypes: schema.SoftSkillTypePowerInput[];
  info: string;
  studentHint: string;
  teacherHint: string;
  attachmentFiles: schema.TaskFileInput[];
  infoAttachmentFiles: schema.TaskInfoFileInput[];
  taskCriteriaInput: schema.TaskCriterionInput[];
  coAuthorIds: string[];
  laboriousness: number;
  code: string;
  licenseId: string;
  scope: schema.ScopeForSet;
  archived: boolean;
  isOffline: boolean;
  note: string;
  title: string;
  assignmentType: schema.TaskAssignmentEnum;
  contentTags: schema.ContentTagInput[];
  checkTypes: schema.TaskCheckEnum[];
  taskSolutionType: schema.TaskSolutionTypeEnum;
  taskExecutionType: schema.ModuleExecutionType;
  teamSettingTask: schema.TeamSettingTaskInput | null;

  constructor(input: Partial<schema.TaskMetaInput> = {}) {
    this.author = input.author ?? 'Не указан';
    this.links = input.links ?? 'Нет ссылок';
    this.info = input.info ?? 'Нет информации';
    this.softSkillTypes = input.softSkillTypes ?? [];
    this.type = input.type ?? schema.TaskTypeEnum.CHECK;
    this.checkType = input.checkType ?? schema.TaskCheckEnum.AUTO_CHECK;
    this.unlimitedAttempts = input.unlimitedAttempts ?? true;
    this.studentHint = input.studentHint ?? '';
    this.teacherHint = input.teacherHint ?? '';
    this.attachmentFiles = input.attachmentFiles ?? [];
    this.infoAttachmentFiles = input.infoAttachmentFiles ?? [];
    this.taskCriteriaInput = input.taskCriteriaInput ?? [];
    this.coAuthorIds = input.coAuthorIds ?? [];
    this.laboriousness = input.laboriousness ?? GeneratorHelper.rangeNumber(3, 100);
    this.code = input.code ?? '';
    this.licenseId = input.licenseId ?? '1';
    this.archived = input.archived ?? false;
    this.isOffline = input.isOffline ?? false;
    this.note = input.note ?? '';
    this.title = input.title ?? CommonHelper.getUnique(GeneratorHelper.productName());
    this.assignmentType = input.assignmentType ?? schema.TaskAssignmentEnum.INDIVIDUAL;
    this.teamSettingTask = input.teamSettingTask ?? null;
    this.contentTags = input.contentTags ?? [];
    this.checkTypes = input.checkTypes ?? [];
    this.taskSolutionType = input.taskSolutionType ?? schema.TaskSolutionTypeEnum.GITLAB;
    this.taskExecutionType = input.taskExecutionType ?? schema.ModuleExecutionType.INDIVIDUAL;
    this.scope = input.scope ?? {
      code: schema.ScopeEnum.GLOBAL,
      users: [],
      schools: [],
    };
  }
}

export class TaskTeamSettingsRequest {
  durationAutoDisbandment?: number | null;
  enableSurrenderTeam?: boolean | null;
  id?: string | null;
  location: schema.LocationEnum;
  maxAmountMember: number;
  minAmountMember: number;
  teamCreateOption: schema.TeamCreateOptionEnum;

  constructor(input: Partial<schema.TeamSettingTaskInput> = {}) {
    this.durationAutoDisbandment = input.durationAutoDisbandment ?? null;
    this.enableSurrenderTeam = input.enableSurrenderTeam ?? null;
    this.id = input.id ?? null;
    this.location = input.location ?? schema.LocationEnum.STAGE;
    this.maxAmountMember = input.maxAmountMember ?? GeneratorHelper.rangeNumber(9, 15);
    this.minAmountMember = input.minAmountMember ?? GeneratorHelper.rangeNumber(2, 8);
    this.teamCreateOption = input.teamCreateOption ?? schema.TeamCreateOptionEnum.MANUAL;
  }
}
