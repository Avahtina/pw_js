import { GraphQLClient } from '../graphql-client';
import { CommonHelper, GeneratorHelper } from '../../../utils/helpers';
import { S21StudyProgramInput } from '../../../utils/graphql/generated/schema.generated';

export class S21StudyProgramGraphqlApi extends GraphQLClient {
  /**
   * Мутация: CreateStudyProgram
   * Описание: Добавить учебную программу
   */
  async createStudyProgram(studyProgramName = CommonHelper.getUnique(GeneratorHelper.productName())): Promise<{ id: string; name: string }> {
    return this.mutation((mutation) => {
      const response = mutation.s21StudyProgram!.createStudyProgram({ studyProgramName });
      return {
        id: response.studyProgramId!,
        name: response.studyProgramName!,
      };
    });
  }

  /**
   * Мутация: SaveStudyProgram
   * Описание: Добавить учебную программу
   */
  async saveStudyProgram(studyProgram: S21StudyProgramInput): Promise<{ id: string; name: string }> {
    return this.mutation((mutation) => {
      const response = mutation.s21StudyProgram!.saveStudyProgram({ studyProgram });
      return {
        id: response.studyProgramId!,
        name: response.studyProgramName!,
      };
    });
  }
}
