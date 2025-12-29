import { CommonHelper, GeneratorHelper } from '../../../../../utils/helpers';
import { S21StudyProgramInput, S21StudyProgramCourseInput } from '../../../../../utils/graphql/generated/schema.generated';

export class StudyProgramRequest {
  isPublic: boolean;
  studyProgramId: string;
  studyProgramName: string;
  studyProgramCourses: S21StudyProgramCourseInput[];

  constructor(input: Partial<S21StudyProgramInput> & { studyProgramId: string; studyProgramCourses: S21StudyProgramCourseInput[] }) {
    this.isPublic = input.isPublic ?? false;
    this.studyProgramId = input.studyProgramId;
    this.studyProgramCourses = input.studyProgramCourses ?? [];
    this.studyProgramName = input.studyProgramName ?? CommonHelper.getUnique(GeneratorHelper.productName());
  }
}
