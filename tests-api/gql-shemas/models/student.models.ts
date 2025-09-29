import * as graphqlTypes from "../generated/graphql-types";
import { CommonHelper, DataHelper, GeneratorHelper } from "../../../utils/helpers";
  
// --- Study Module Meta ---
  export class StudyModuleMetaRequestModel implements graphqlTypes.IStudyModuleMetaInput {
    avatarUrl?: string;
    bookCoverUrl?: string;
    bookId?: string;
    duration: number;
    executionType?: graphqlTypes.IModuleExecutionType;
    files: graphqlTypes.ITaskInfoFileInput[];
    goalLevelTests: graphqlTypes.IGoalLevelTestInput[];
    idea: string;
    landingTemplateId: string;
    mainIdea?: string;
    mandatory: boolean;
    moduleType: graphqlTypes.IModuleType;
    nameRecommendationId?: string;
    note?: string;
    possibleDifficulties?: string;
    problem: string;
    scope?: graphqlTypes.InputMaybe<graphqlTypes.IScopeForSet>;
    stageId: number;
    subjectId: string;
    title: string;
    typicalLessonDistribution?: string;
  
    constructor(request: Partial<graphqlTypes.IStudyModuleMetaInput> = {}) {
      this.avatarUrl = request.avatarUrl ?? undefined;
      this.bookCoverUrl = request.bookCoverUrl ?? undefined;
      this.bookId = request.bookId ?? undefined;
      this.duration = request.duration ?? GeneratorHelper.rangeNumber(10, 120);
      this.executionType =
        (request.executionType as graphqlTypes.IModuleExecutionType) ??
        DataHelper.getRandomEnumValue(graphqlTypes.IModuleExecutionType);
      this.files = request.files ?? [];
      this.goalLevelTests = request.goalLevelTests ?? [];
      this.idea = request.idea ?? GeneratorHelper.paragraph(1);
      this.landingTemplateId = request.landingTemplateId ?? GeneratorHelper.uuid();
      this.mainIdea = request.mainIdea ?? undefined;
      this.mandatory = request.mandatory ?? false;
      this.moduleType =
        (request.moduleType as graphqlTypes.IModuleType) ??
        DataHelper.getRandomEnumValue(graphqlTypes.IModuleType);
      this.nameRecommendationId = request.nameRecommendationId ?? undefined;
      this.note = request.note ?? undefined;
      this.possibleDifficulties = request.possibleDifficulties ?? undefined;
      this.problem = request.problem ?? GeneratorHelper.paragraph(1);
      this.scope = request.scope ?? undefined;
      this.stageId = request.stageId ?? GeneratorHelper.rangeNumber(1, 10);
      this.subjectId = request.subjectId ?? GeneratorHelper.uuid();
      this.title = request.title ?? CommonHelper.getUnique(GeneratorHelper.words(2));
      this.typicalLessonDistribution = request.typicalLessonDistribution ?? undefined;
    }
  }
