import * as graphqlTypes from "../generated/graphql-types";
import { CommonHelper, GeneratorHelper } from "../../../utils/helpers";
import { StudyModuleMetaRequestModel } from "./student.models";
  
  // --- Course ---
  export class SaveCourseMetaRequestModel implements graphqlTypes.ISaveCourseMetaMutationVariables {
    courseMeta: graphqlTypes.ICourseMetaInput;
  
    constructor(request: Partial<graphqlTypes.ISaveCourseMetaMutationVariables> = {}) {
      this.courseMeta = request.courseMeta ?? {
        name: CommonHelper.getUnique(GeneratorHelper.words(2)),
        description: GeneratorHelper.paragraph(1),
        courseType: graphqlTypes.ICourseType.COURSE,
        experience: GeneratorHelper.rangeNumber(1, 100),
        percentageOfCompletion: GeneratorHelper.rangeNumber(1, 100),
        subjectId: GeneratorHelper.uuid(),
        tags: [GeneratorHelper.word(5), GeneratorHelper.word(6)],
        attemptsCount: 3,
        isUnlimitedAttempts: false,
      };
    }
  }
  

  
  // --- Goal Element ---
  export class StudyModuleGoalElementRequestModel implements graphqlTypes.IStudyModuleGoalElementInput {
    id?: string;
    letter?: string;
    levelId?: string;
    // eslint-disable-next-line id-blacklist
    number?: string;
    order: number;
    studentDescription: string;
    studentExample: string;
  
    constructor(request: Partial<graphqlTypes.IStudyModuleGoalElementInput> = {}) {
      this.id = request.id ?? GeneratorHelper.uuid();
      this.letter = request.letter ?? undefined;
      this.levelId = request.levelId ?? GeneratorHelper.uuid();
      // eslint-disable-next-line id-blacklist
      this.number = request.number ?? undefined;
      this.order = request.order ?? 1;
      this.studentDescription = request.studentDescription ?? GeneratorHelper.paragraph(1);
      this.studentExample = request.studentExample ?? GeneratorHelper.paragraph(1);
    }
  }
  
  // --- Level ---
  export class StudyModuleLevelRequestModel implements graphqlTypes.IStudyModuleLevelInput {
    level: number;
    goalElements: graphqlTypes.IStudyModuleGoalElementInput[];
  
    constructor(request: Partial<graphqlTypes.IStudyModuleLevelInput> = {}) {
      this.level = request.level ?? GeneratorHelper.rangeNumber(1, 10);
      this.goalElements =
        request.goalElements?.map(g => new StudyModuleGoalElementRequestModel(g)) ??
        [new StudyModuleGoalElementRequestModel()];
    }
  }
  
  // --- Project Module Save ---
  export class ProjectModuleSaveMainInfoRequestModel {
    moduleId?: string;
    module: graphqlTypes.IStudyModuleMetaInput;
    levels: graphqlTypes.IStudyModuleLevelInput[];
  
    constructor(request: Partial<graphqlTypes.IProjectModuleSaveMainInfoMutationVariables> = {}) {
      this.moduleId = request.moduleId ?? undefined;
      this.module = request.module
        ? new StudyModuleMetaRequestModel(request.module)
        : new StudyModuleMetaRequestModel();
      this.levels = request.levels
        ? (Array.isArray(request.levels)
            ? request.levels.map(l => new StudyModuleLevelRequestModel(l))
            : [new StudyModuleLevelRequestModel(request.levels)])
        : [new StudyModuleLevelRequestModel()];
    }
  
    toVariables(): graphqlTypes.IProjectModuleSaveMainInfoMutationVariables {
      return {
        moduleId: this.moduleId,
        module: this.module,
        levels: this.levels,
      };
    }
  }


export class ScopeForSetRequestModel implements graphqlTypes.IScopeForSet {
    code?: graphqlTypes.InputMaybe<graphqlTypes.IScopeEnum>;
    schools: graphqlTypes.Scalars['ID']['input'][];
    users?: graphqlTypes.InputMaybe<graphqlTypes.Scalars['ID']['input'][]>;
  
    constructor(request: Partial<graphqlTypes.IScopeForSet> = {}) {
      this.code = request.code ?? undefined;
      this.schools = request.schools ?? [GeneratorHelper.uuid()];
      this.users = request.users ?? [GeneratorHelper.uuid()];
    }
  }

