FROM node:latest
WORKDIR /app
COPY package.json ./
COPY . .
RUN yarn install --pure-lockfile
CMD  node index.js
##
