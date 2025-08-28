FROM node:16-alpine3.17
WORKDIR /app
COPY package.json ./
COPY . .
RUN npm install
CMD [ "yarn", "start" ]
