import { Cache, createClient, type QueryFetcher } from 'gqty';
import { generatedSchema, scalarsEnumsHash, type GeneratedSchema } from './schema.generated';

// Фетчер
const queryFetcher: QueryFetcher = async function ({ query, variables, operationName }) {
  try {
    const response = await fetch('https://sp13-platform.sdp.21-school.ru/services/graphql', {
      method: 'POST',
      headers: {
        Cookie:
          '_ga_NV2EL9B4XW=GS2.1.s1762527824$o2$g1$t1762527829$j55$l0$h0; _gid=GA1.2.1437945611.1762760337; _ga_94PX1KP3QL=GS2.1.s1762849143$o1$g0$t1762849145$j58$l0$h0; _ga_FVWC4GKEYS=GS2.1.s1762946321$o3$g0$t1762946345$j36$l0$h0; _ga=GA1.2.991524061.1762760337; SI=d369de60-0e70-4bdd-9f31-9a6698c25fd6; tokenId=eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJKNTJtaWtoSDhPb0htRy1sSHV3UXB4d0ljblNSWGlhQk1tTVRHc1Bqdkk4In0.eyJleHAiOjE3NjMwNzE4MjcsImlhdCI6MTc2MzA0MjUyMiwiYXV0aF90aW1lIjoxNzYzMDM1ODI3LCJqdGkiOiI4NDI5YTI3MC1lZDZkLTQwMWMtYjkwNS1jNTk0YzM4NzMxYWYiLCJpc3MiOiJodHRwczovL3NwMTMtYXV0aC5zZHAuMjEtc2Nob29sLnJ1L2F1dGgvcmVhbG1zL0VkdVBvd2VyS2V5Y2xvYWsiLCJhdWQiOiJhY2NvdW50Iiwic3ViIjoiZjNmYTczOTEtYmIyOC00ZmE0LWEzZTItZmM0NWMzYTNmMzMzIiwidHlwIjoiQmVhcmVyIiwiYXpwIjoic2Nob29sMjEiLCJub25jZSI6ImYzZDAyMDE0LTEyNDgtNGI3My04ZDhiLTE1ZmExODEwMTY4OSIsInNlc3Npb25fc3RhdGUiOiJmMjk5NGZkOS00Mjg0LTQzZjQtYmRkOS1iMmI0YWEwMGVhM2UiLCJhY3IiOiIwIiwiYWxsb3dlZC1vcmlnaW5zIjpbImh0dHBzOi8vcGxhdGZvcm0uMjEtc2Nob29sLnJ1Il0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJkZWZhdWx0LXJvbGVzLWVkdXBvd2Vya2V5Y2xvYWsiLCJvZmZsaW5lX2FjY2VzcyIsInVtYV9hdXRob3JpemF0aW9uIl19LCJyZXNvdXJjZV9hY2Nlc3MiOnsiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsIm1hbmFnZS1hY2NvdW50LWxpbmtzIiwidmlldy1wcm9maWxlIl19fSwic2NvcGUiOiJvcGVuaWQgcHJvZmlsZSBlbWFpbCIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJ1c2VyX2lkIjoiNWM3YWM4MDAtYzA3MS00YzQ2LWI5OTctNWRmNTI4Y2YwNzAyIiwibmFtZSI6Ikpvc2llIFNob3J0ZWFyIiwiYXV0aF90eXBlX2NvZGUiOiJkZWZhdWx0IiwicHJlZmVycmVkX3VzZXJuYW1lIjoiam9zaWVzaG8iLCJnaXZlbl9uYW1lIjoiSm9zaWUiLCJmYW1pbHlfbmFtZSI6IlNob3J0ZWFyIiwiZW1haWwiOiJqb3NpZXNob0BzdHVkZW50LjIxLXNjaG9vbC5ydSJ9.RfLGgqTVS8rC-Mkr3zYNl8UWiuUkIGRF5THFDSbH7EIFQfXDJ9KXQKZaIPFTtkIpiVZSZ7kAvq_ovsSz3qYbHdQNd-VvhJC7q_oN-a2jnA0h_Lt2Z90Mlvsa-mYIehbqz1cTxxVs_PFkgJYNMighzxPdDSea2OagjyIWSfjG5dFlqHO7x7PGkprWkbIvZSHLXT2EclXsI_iy2_luDy_MAOBogMHJc1_37K1rYi2Ggw_VUEZR328OKRwOwUEWMgE74N5CXp-a44i-7khX_CukAA2La7tuX0sTlr_4AwwhFawzdjCcdrFJTYo9mIw7tRNcL31ByKb3bBiky8Brauv0Tw; localeCode=en_EN',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables,
        operationName,
      }),
    });

    console.log(
      'BODY:',
      JSON.stringify({
        query,
        variables,
        operationName,
      }),
    );
    console.log('Response URL:', response.url);
    console.log('Response status:', response.status);

    if (!response.ok) {
      throw new Error(`Network error: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('GraphQL result:', result);

    if (result.errors) {
      throw new Error(`GraphQL error: ${JSON.stringify(result.errors)}`);
    }

    return result;
  } catch (error) {
    console.error('queryFetcher error:', error);
    throw error;
  }
};

const cache = new Cache(undefined, {
  maxAge: 0,
  normalization: false,
});

export const testClient = createClient<GeneratedSchema>({
  schema: generatedSchema,
  scalars: scalarsEnumsHash,
  cache,
  fetchOptions: {
    fetcher: queryFetcher,
  },
});
