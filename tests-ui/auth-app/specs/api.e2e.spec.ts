import { GraphQLHelper } from '../../../graphql/generated/graphql-utils';
import { test } from '@playwright/test';

test.describe('User API', () => {
  let graphql: GraphQLHelper;

  test.beforeEach(() => {
    graphql = new GraphQLHelper();
  });

  // eslint-disable-next-line playwright/expect-expect
  test.only('Пример 1', async () => {
    const user = await graphql.getCurrentUser();
    console.log(user.id);
  });
});
