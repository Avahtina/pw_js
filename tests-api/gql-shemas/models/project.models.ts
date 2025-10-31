import * as graphqlTypes from '../generated/graphql-types';
import { CommonHelper, GeneratorHelper } from '../../../utils/helpers';
import { mergeWithDefaults } from './merge-model';

// --- Course ---
export class SaveCourseMetaRequestModel implements graphqlTypes.ISaveCourseMetaMutationVariables {
  courseMeta: graphqlTypes.ICourseMetaInput;

  constructor(request: { courseMeta?: Partial<graphqlTypes.ICourseMetaInput> } = {}) {
    const defaults: graphqlTypes.ICourseMetaInput = {
      name: CommonHelper.getUnique(GeneratorHelper.words(2)),
      description: GeneratorHelper.paragraph(1),
      courseType: graphqlTypes.ICourseType.Intensive,
      experience: GeneratorHelper.rangeNumber(1, 100),
      percentageOfCompletion: GeneratorHelper.rangeNumber(1, 100),
      subjectId: GeneratorHelper.uuid(),
      tags: [GeneratorHelper.word(5), GeneratorHelper.word(6)],
      attemptsCount: 3,
      isUnlimitedAttempts: false,
      attemptCountingFormula: undefined,
      contentTags: undefined,
      courseId: undefined,
    };

    this.courseMeta = mergeWithDefaults(request.courseMeta, defaults);
  }
}

// --- Goal Element ---
export class StudyModuleGoalElementModel {
  id?: string;
  letter?: string;
  levelId?: string;
  // eslint-disable-next-line id-blacklist
  number?: string;
  order?: number;
  studentDescription!: string;
  studentExample!: string;

  constructor(input: Partial<graphqlTypes.IStudyModuleGoalElementInput>) {
    const defaults: graphqlTypes.IStudyModuleGoalElementInput = {
      letter: GeneratorHelper.word(1),
      // eslint-disable-next-line id-blacklist
      number: GeneratorHelper.word(2),
      studentDescription: GeneratorHelper.word(3),
      studentExample: GeneratorHelper.word(4),
    };
    Object.assign(this, mergeWithDefaults(input, defaults));
  }
}

// --- Level ---
export class StudyModuleLevelModel {
  goalElements: graphqlTypes.IStudyModuleGoalElementInput[];
  level: number;

  constructor(input: Partial<graphqlTypes.IStudyModuleLevelInput>) {
    this.level = input.level ?? GeneratorHelper.rangeNumber(1, 10);
    this.goalElements = input.goalElements ?? [new StudyModuleGoalElementModel({})];
  }
}

export class ScopeForSetRequestModel {
  code?: graphqlTypes.InputMaybe<graphqlTypes.IScopeEnum>;
  schools: graphqlTypes.Scalars['ID']['input'][];
  users?: graphqlTypes.InputMaybe<graphqlTypes.Scalars['ID']['input'][]>;

  constructor(request: Partial<graphqlTypes.IScopeForSet> = {}) {
    this.code = request.code ?? undefined;
    this.schools = request.schools ?? [GeneratorHelper.uuid()];
    this.users = request.users ?? [GeneratorHelper.uuid()];
  }
}
