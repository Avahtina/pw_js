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
  preImport: `
    // Type fixes for tuples
    type StringTuple = [string, string];
    type StringArray = string[];
  `,
  introspection: {
    endpoint: './graphql/shemas/schema.gql',
    headers: {},
  },
  destination: './graphql/generated/gqty-client.ts',
  subscriptions: false,
  javascriptOutput: false,
};

module.exports = config;
