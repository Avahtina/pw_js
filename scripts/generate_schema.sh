#!/bin/bash

mkdir -p ./graphql/shemas/
touch ./graphql/shemas/schema.gql
cat ./node_modules/@back/gql-shema/src/main/resources/*.graphqls > ./graphql/shemas/schema.gql
echo  "scalar StringMatrix" >>  ./graphql/shemas/schema.gql
sed -i 's/\[\[String\!\]\!\]\!/StringMatrix/g' ./graphql/shemas/schema.gql
yarn gqty generate

