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
  preImport:  '/* eslint-disable */',
  introspection: {
    endpoint: './utils/gql-shemas/schema.gql',
    headers: {},
  },
  destination: '../utils/gql-shemas/generated/schema.generated.ts',
  subscriptions: false,
  javascriptOutput: false,
};

module.exports = config;
