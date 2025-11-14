import { testClient } from './test-client';

export class GraphQLHelper {
  async query<T>(buildQuery: (query: typeof testClient.query) => T): Promise<T> {
    return await testClient.resolve(({ query }) => buildQuery(query));
  }

  async getCurrentUser() {
    return this.query((query) => {
      const currentUser = query.user.getCurrentUser;
      return {
        id: currentUser.id,
        email: currentUser.email,
      };
    });
  }
}
