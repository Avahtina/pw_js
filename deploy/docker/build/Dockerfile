FROM harbor.sdp.21-school.ru/base_images_pcbl/node:18.14-alpine
WORKDIR /app
COPY ["tsconfig.json", "yarn.lock", "package.json", "./"]
RUN yarn global add allure-commandline
RUN yarn global add junit-report-merger
RUN yarn install

RUN apk add --no-cache bash curl musl && \
    apk add --no-cache jq &&\
    apk upgrade --no-cache libcrypto3 libssl3

RUN curl https://dl.min.io/client/mc/release/linux-amd64/mc \
    -o /bin/mc && \
    chmod +x /bin/mc
COPY tests-ui /app/tests-ui
COPY tests-api /app/tests-api
COPY utils /app/utils
