const { print } = require('graphql');
const { loadFilesSync } = require('@graphql-tools/load-files');
const { mergeTypeDefs } = require('@graphql-tools/merge');
const fs = require('fs');

const typesArray = loadFilesSync('./node_modules/@back/gql-shema/src/main/resources');

const typeDefs = mergeTypeDefs(typesArray);
fs.writeFileSync('./utils/graphql/shemas/schema.gql', print(typeDefs));
fs.appendFileSync('./utils/graphql/shemas/schema.gql', "\n scalar StringMatrix", (err) => {
  console.log('Data appended successfully!');
});
