/* eslint-disable @typescript-eslint/member-ordering,@typescript-eslint/no-explicit-any,@typescript-eslint/no-unsafe-return */
import { Cache, createClient, type QueryFetcher } from 'gqty';
import { BaseRequests } from './base-requests';
import { APIRequestContext } from '@playwright/test';
import { generatedSchema, GeneratedSchema, scalarsEnumsHash } from '../../utils/graphql/generated/schema.generated';

export class GraphQLClient extends BaseRequests {
  constructor(context: APIRequestContext, baseurl: string) {
    super(context, baseurl);
  }

  queryFetcher: QueryFetcher = async ({ query, variables, operationName }) => {
    const response = await this.post<any>('/services/graphql', JSON.stringify({ query, variables, operationName }), {
      'Content-Type': 'application/json',
    });

    if (response?.getStatus !== 200) {
      const status = response?.getStatus || 'unknown';
      const body = response?.getBody ? JSON.stringify(response.getBody) : 'empty';
      throw new Error(`HTTP Error ${status} - Response: ${body}`);
    }

    return response.getBody;
  };

  cache = new Cache(undefined, {
    maxAge: 0,
    normalization: false,
  });

  graphqlClient = createClient<GeneratedSchema>({
    schema: generatedSchema,
    scalars: scalarsEnumsHash,
    cache: this.cache,
    fetchOptions: {
      fetcher: this.queryFetcher,
    },
  });
}
