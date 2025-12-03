import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class ModuleLevelRequest {
  level: number;
  goalElements: schema.StudyModuleGoalElementInput[];

  constructor(input: Partial<schema.StudyModuleLevelInput> = {}) {
    this.level = input.level ?? 3;
    this.goalElements = input.goalElements ?? [
      {
        letter: 'А',
        studentDescription: '3.0',
        studentExample: '3.0',
        // eslint-disable-next-line id-blacklist
        number: '',
      },
    ];
  }
}
