import { testClient } from './test-client';

export class GraphQLHelper {
  async query<T>(queryFn: (client: typeof testClient) => T): Promise<T> {
    return await queryFn(testClient);
  }

  async getCurrentUser() {
    return await testClient.resolve(
      ({ query }) => {
        const currentUser = query.user.getCurrentUser;
        return {
          id: currentUser.id,
          email: currentUser.email,
        };
      },
      { operationName: 'getCurrentUser' },
    );
  }
}
