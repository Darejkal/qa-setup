FROM node:latest
WORKDIR /app
COPY package.json ./
COPY . .
RUN npm install
CMD [ "yarn", "start" ]
