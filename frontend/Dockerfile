# stage0
FROM node:20.16-bullseye AS build
WORKDIR /app
ADD package.json /app/package.json
#ADD yarn.lock /app/yarn.lock
WORKDIR /app
COPY . .
RUN --mount=type=cache,target=/root/.yarn YARN_CACHE_FOLDER=/root/.yarn yarn install --frozen-lockfile
RUN yarn build
FROM nginx:alpine
#USER root

## Remove default nginx index page
#RUN rm -rf /usr/share/nginx/html

# Copy from the stage 1
COPY --from=build /app/dist /usr/share/nginx/html
COPY .nginx/nginx.conf /etc/nginx/conf.d/default.conf

# COPY nginx/nginx.conf /etc/nginx/conf.d
EXPOSE 80
ENTRYPOINT ["nginx", "-g", "daemon off;"]
