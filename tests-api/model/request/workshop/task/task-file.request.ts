import * as schema from '../../../../../utils/graphql/generated/schema.generated';
import { GeneratorHelper } from '../../../../../utils/helpers';

export class TaskFileRequest {
  filePath: string;
  fileName: string;
  fileSize: number;
  fileOrder: number;
  forStudent: boolean;
  forTeacher: boolean;
  extension: schema.FileExtensionEnum;

  constructor(input: Partial<schema.TaskFileInput> = {}) {
    this.forStudent = input.forStudent ?? true;
    this.forTeacher = input.forTeacher ?? false;
    this.extension = input.extension ?? schema.FileExtensionEnum.JPEG;
    this.fileOrder = input.fileOrder ?? GeneratorHelper.rangeNumber(1, 10);
    this.fileSize = input.fileSize ?? GeneratorHelper.rangeNumber(1, 1000);
    this.fileName = input.fileName ?? `test${GeneratorHelper.numberStr(2)}.${this.extension.toLowerCase()}`;
    this.filePath =
      input.filePath ?? `/private_s21/${GeneratorHelper.uuid()}?path=${GeneratorHelper.uuid()}/${GeneratorHelper.uuid()}/${this.fileName}`;
  }
}
