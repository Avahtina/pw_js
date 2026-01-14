import { CommonHelper, GeneratorHelper } from '../../../../../utils/helpers';
import { S21SchoolInput } from '../../../../../utils/graphql/generated/schema.generated';

export class SchoolRequest {
  fullName: string;
  shortName: string;
  examUrl: string;
  email: string;
  timeZoneId: string;
  isChildSchool: boolean;

  constructor(input: Partial<S21SchoolInput> & { timeZoneId: string }) {
    this.fullName = input.fullName ?? CommonHelper.getUnique(GeneratorHelper.productName());
    this.shortName = input.shortName ?? GeneratorHelper.words(1);
    this.examUrl = input.examUrl ?? GeneratorHelper.url();
    this.email = input.email ?? GeneratorHelper.email();
    this.isChildSchool = input.isChildSchool ?? false;
    this.timeZoneId = input.timeZoneId;
  }
}
