#!/bin/bash

rm -r ./utils/graphql/shemas/*
mkdir -p ./utils/graphql/shemas/
node ./scripts/merge-schema.js
perl -pi -e 's/\[\[String!\]!\]!/StringMatrix/g' ./utils/graphql/shemas/schema.gql

yarn gqty generate