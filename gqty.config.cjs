/**
 * @type {import("@gqty/cli").GQtyConfig}
 */
const config = {
  enumsAsStrings: false,
  react: false,
  scalarTypes: {
    UUID: 'string',
    DateTime: 'string',
    Date: 'string',
    Int: 'number',
    Float: 'number',
    Boolean: 'boolean',
  },
  preImport: '/* eslint-disable */',
  introspection: {
    endpoint: './utils/graphql/shemas/schema.gql',
    headers: {},
  },
  destination: './utils/graphql/generated/schema.generated.ts',
  subscriptions: false,
  javascriptOutput: false,
};

module.exports = config;
