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
    try {
      const response = await this.post<any>(
        '/services/graphql',
        JSON.stringify({
          query,
          variables,
          operationName,
        }),
        {
          'Content-Type': 'application/json',
          cookie:
            'tokenId=eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJiX1FsZnNYeGV0RjlXdG56RTRWU1VDS3lNX3h0Tzd3SFdtdXBzNVBHTkw4In0.eyJleHAiOjE3NjMzOTcyNzksImlhdCI6MTc2MzM5NjY3OSwiYXV0aF90aW1lIjoxNzYzMzk1MDk4LCJqdGkiOiI5MDg5MjM1Ny1iMmViLTQyOWQtODhmOC1lYzY0NTM1Mzc1NTgiLCJpc3MiOiJodHRwczovL3NkMDItYXV0aC5zZHAuMjEtc2Nob29sLnJ1L2F1dGgvcmVhbG1zL0VkdVBvd2VyS2V5Y2xvYWsiLCJhdWQiOiJhY2NvdW50Iiwic3ViIjoiYTYzZDdhMmYtMjQ0Ny00YTgyLTg1OWItODE2NDgxZjA4MjUxIiwidHlwIjoiQmVhcmVyIiwiYXpwIjoic2Nob29sMjEiLCJub25jZSI6IjM1NjcyYjQ3LTEwNmYtNDQ1NC1hMmViLWU3ZmNiNWNjOTRhYyIsInNlc3Npb25fc3RhdGUiOiI4ZDJmMmNkMy1jODUyLTQ3ZTctODE2Mi05ZmU3YjFmMGRhZDQiLCJhY3IiOiIwIiwiYWxsb3dlZC1vcmlnaW5zIjpbImh0dHBzOi8vZGVtby1kYXRhLXMyMS5wY2JsdG9vbHMucnUiLCJodHRwczovL2xvY2FsaG9zdDozMDAwIiwiaHR0cHM6Ly9kZW1vLWRhdGEtczIxLWFkbWluLnBjYmx0b29scy5ydSJdLCJyZWFsbV9hY2Nlc3MiOnsicm9sZXMiOlsib2ZmbGluZV9hY2Nlc3MiLCJ1bWFfYXV0aG9yaXphdGlvbiJdfSwicmVzb3VyY2VfYWNjZXNzIjp7ImFjY291bnQiOnsicm9sZXMiOlsibWFuYWdlLWFjY291bnQiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsInZpZXctcHJvZmlsZSJdfX0sInNjb3BlIjoib3BlbmlkIHByb2ZpbGUgZW1haWwiLCJlbWFpbF92ZXJpZmllZCI6ZmFsc2UsInVzZXJfaWQiOiI4M2ZkZTQwMy1iNGEyLTQwYTktOTRhNS05OGZlNWY2ZDI2YWMiLCJuYW1lIjoi0K7RgNC40Lkg0IHQttC-0LIiLCJhdXRoX3R5cGVfY29kZSI6ImRlZmF1bHQiLCJwcmVmZXJyZWRfdXNlcm5hbWUiOiJ5ZXpob3YteXVyaXkiLCJtaWRkbGVfbmFtZSI6ItCQ0YDRgtC10LzQvtCy0LjRhyIsImdpdmVuX25hbWUiOiLQrtGA0LjQuSIsImZhbWlseV9uYW1lIjoi0IHQttC-0LIiLCJlbWFpbCI6InRlc3QreWV6aG92LXl1cml5QDIxLXNjaG9vbC5ydSJ9.YBoR-0cXIaqFu2JzBriILe3acw--d-9kv_hmF-jCyM0woYupr93tmMqzs_17EqN-aClHBB2aKStM-Vc2hNFpyFesO3Ibm4jb_BTbHPoLqbM9_NoQ7cRJDay30TPdvs4gqfDvKNw8sgiwyrwhUz-nTro-7oTypRc6GTbuTzt-65WyaBckzJKksORe87ZiDkCkz3M-3xXvDLmCuGF3QhHjb8CzFOgkyj8FIB1JncQcss4C7sIrJGiELBus98r-tTtTwD6C9ElQX0du2P5QXTpd0Glw8zZTeNvJGJRZbCm3wc5R3kvPuqah3MR8og0XykuE2RDPzH4B9cVw3S-yK9pjEg',
        },
      );

      return response.getBody;
    } catch (error) {
      console.error('queryFetcher error:', error);
      throw error;
    }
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
