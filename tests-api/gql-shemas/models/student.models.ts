import * as graphqlTypes from '../generated/graphql-types';
import { GeneratorHelper } from '../../../utils/helpers';

export class StudyModuleMetaModel {
  avatarUrl?: string;
  bookCoverUrl?: string;
  bookId?: string;
  coverUrl?: string;
  duration!: number;
  executionType?: graphqlTypes.IModuleExecutionType;
  files?: graphqlTypes.ITaskInfoFileInput[];
  goalLevelTests?: graphqlTypes.IGoalLevelTestInput[];
  idea!: string;
  landingTemplateId!: string;
  mainIdea?: string;
  mandatory!: boolean;
  moduleType!: graphqlTypes.IModuleType;
  nameRecommendationId?: string;
  note?: string;
  possibleDifficulties?: string;
  problem!: string;
  scope?: graphqlTypes.IScopeForSet;
  stageId!: number;
  subjectId!: string;
  title!: string;
  typicalLessonDistribution?: string;

  constructor(input: Partial<graphqlTypes.IStudyModuleMetaInput> & { landingTemplateId: string; subjectId: string; stageId: number }) {
    this.avatarUrl = input.avatarUrl ?? GeneratorHelper.url();
    this.bookCoverUrl = input.bookCoverUrl ?? GeneratorHelper.url();
    this.coverUrl = input.coverUrl ?? GeneratorHelper.url();
    this.duration = input.duration ?? GeneratorHelper.rangeNumber(30, 180);
    this.idea = input.idea ?? GeneratorHelper.paragraph(1);
    this.mandatory = input.mandatory ?? GeneratorHelper.getRandomBoolean();
    this.moduleType = input.moduleType ?? graphqlTypes.IModuleType.PmoCustom;
    this.problem = input.problem ?? GeneratorHelper.paragraph(1);
    this.title = input.title ?? GeneratorHelper.words(3);

    this.bookId = input.bookId ?? undefined;
    this.landingTemplateId = input.landingTemplateId;
    this.subjectId = input.subjectId;
    this.stageId = input.stageId;

    this.mainIdea = input.mainIdea ?? undefined;
    this.note = input.note ?? undefined;
    this.possibleDifficulties = this.possibleDifficulties ?? undefined;
    this.typicalLessonDistribution = this.typicalLessonDistribution ?? undefined;
  }

  toProjectInput(): graphqlTypes.IStudyModuleMetaInput {
    return {
      title: this.title,
      idea: this.idea,
      subjectId: this.subjectId,
      stageId: this.stageId,
      duration: this.duration,
      problem: this.problem,
      mandatory: this.mandatory,
      landingTemplateId: this.landingTemplateId,
      moduleType: this.moduleType,
      executionType: this.executionType,
      scope: this.scope,
    };
  }
}
