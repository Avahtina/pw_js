import ENV from '../../../../../utils/ENV';
import { GeneratorHelper } from '../../../../../utils/helpers';
import * as schema from '../../../../../utils/graphql/generated/schema.generated';

export class UserModel {
  email?: string;
  login?: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  userFroleSets?: schema.UserFroleSetInput[];
  businessAdminRoles?: schema.BusinessAdminRoleInput[];
  deletedFunctionalRoles: schema.FunctionalRoleInput[];
  newAndUpdatedFunctionalRoles: schema.FunctionalRoleInput[];

  constructor(
    input: Partial<schema.UserInput> & {
      newAndUpdatedFunctionalRoles: schema.FunctionalRoleInput[];
    },
  ) {
    this.email = input.email ?? GeneratorHelper.email();
    this.login = input.login ?? GeneratorHelper.email().split('@')[0];
    this.firstName = input.firstName ?? GeneratorHelper.firstName();
    this.lastName = input.lastName ?? GeneratorHelper.lastName();
    this.middleName = input.middleName ?? GeneratorHelper.middleName();
    this.deletedFunctionalRoles = input.deletedFunctionalRoles ?? [];
    this.userFroleSets = input.userFroleSets ?? [];
    this.newAndUpdatedFunctionalRoles = input.newAndUpdatedFunctionalRoles;
    this.businessAdminRoles = input.businessAdminRoles ?? [
      { productId: ENV.PLATFORM_PRODUCT_ID, schoolId: ENV.PLATFORM_ORG_UNIT_ID, status: schema.RoleStatus.ACTIVE },
    ];
  }
}
