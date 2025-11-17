#!/bin/bash

mkdir -p ./utils/graphql/shemas/
touch ./utils/graphql/shemas/schema.gql
cat ./node_modules/@back/gql-shema/src/main/resources/*.graphqls > ./utils/graphql/shemas/schema.gql
echo "scalar StringMatrix" >> ./utils/graphql/shemas/schema.gql

perl -pi -e 's/\[\[String!\]!\]!/StringMatrix/g' ./utils/graphql/shemas/schema.gql

yarn gqty generate