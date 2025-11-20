import { GeneratorHelper } from '../../../../utils/helpers';
import * as schema from '../../../../utils/graphql/generated/schema.generated';

export class UserModel {
  email?: string;
  login?: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  deletedFunctionalRoles: schema.FunctionalRoleInput[];
  newAndUpdatedFunctionalRoles: schema.FunctionalRoleInput[];

  constructor(
    input: Partial<schema.UserInput> & {
      deletedFunctionalRoles: schema.FunctionalRoleInput[];
      newAndUpdatedFunctionalRoles: schema.FunctionalRoleInput[];
    },
  ) {
    this.email = input.email ?? GeneratorHelper.email();
    this.login = input.login ?? GeneratorHelper.email().split('@')[0];
    this.firstName = input.firstName ?? GeneratorHelper.firstName();
    this.lastName = input.lastName ?? GeneratorHelper.lastName();
    this.middleName = input.middleName ?? GeneratorHelper.middleName();
    this.deletedFunctionalRoles = input.deletedFunctionalRoles;
    this.newAndUpdatedFunctionalRoles = input.newAndUpdatedFunctionalRoles;
  }
}
