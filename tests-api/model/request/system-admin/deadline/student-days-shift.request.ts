import { StudentsDaysShift } from '../../../../../utils/graphql/generated/schema.generated';
import { GeneratorHelper } from '../../../../../utils/helpers';

export class StudentsDaysShiftRequest {
  studentId: string;
  availableDays: number;

  constructor(input: Partial<StudentsDaysShift> & { studentId: string }) {
    this.studentId = input.studentId;
    this.availableDays = input.availableDays ?? GeneratorHelper.rangeNumber(1, 999);
  }
}
