/* eslint-disable @typescript-eslint/member-ordering,@typescript-eslint/no-explicit-any,@typescript-eslint/no-unsafe-return */
import { Cache, createClient, type QueryFetcher } from 'gqty';
import { BaseRequests } from './base-requests';
import { generatedSchema, GeneratedSchema, scalarsEnumsHash } from '../../utils/graphql/generated/schema.generated';
import { ContextContainer } from '../../utils/context/default.context';

export class GraphQLClient extends BaseRequests {
  constructor(container: ContextContainer, baseurl: string) {
    super(container, baseurl);
  }

  async query<T>(buildQuery: (query: typeof this.graphqlClient.query) => T): Promise<T> {
    return await this.graphqlClient.resolve(({ query }) => buildQuery(query));
  }

  async mutation<T>(buildQuery: (mutation: typeof this.graphqlClient.mutation) => T): Promise<T> {
    return await this.graphqlClient.resolve(({ mutation }) => buildQuery(mutation));
  }

  private queryFetcher: QueryFetcher = async ({ query, variables, operationName }) => {
    console.log(JSON.stringify({ query, variables, operationName }));

    const response = await this.post<any>('/services/graphql', JSON.stringify({ query, variables, operationName }), {
      'Content-Type': 'application/json',
      'x-edu-org-unit-id': 'bc000c30-59d7-4f67-bbf5-70a6f00e0d20',
      'x-edu-product-id': '96098f4b-5708-4c42-a62c-6893419169b3',
    });

    if (response?.getStatus !== 200) {
      const status = response?.getStatus || 'unknown';
      const body = response?.getBody ? JSON.stringify(response.getBody) : 'empty';
      const headers = response?.getHeaders ? JSON.stringify(response.getHeaders) : 'empty';
      throw new Error(`HTTP Error ${status} - Response: ${body} - Headers: ${headers}`);
    }

    return response.getBody;
  };

  private cache = new Cache(undefined, {
    maxAge: 0,
    normalization: false,
  });

  private graphqlClient = createClient<GeneratedSchema>({
    schema: generatedSchema,
    scalars: scalarsEnumsHash,
    cache: this.cache,
    fetchOptions: {
      fetcher: this.queryFetcher,
    },
  });
}
