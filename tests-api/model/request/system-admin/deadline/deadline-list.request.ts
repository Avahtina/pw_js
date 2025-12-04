import { GetDeadlineListGlobalAdminInput } from '../../../../../utils/graphql/generated/schema.generated';

export class DeadlineListRequest {
  pageIndex: number;
  pageSize: number;
  nameSearch: string;

  constructor(input: Partial<GetDeadlineListGlobalAdminInput> & { nameSearch: string }) {
    this.pageIndex = input.pageIndex ?? 0;
    this.pageSize = input.pageSize ?? 10;
    this.nameSearch = input.nameSearch ?? '';
  }
}
