import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

export const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'IMIP Data Platform Service API',
    version: '1.0.0',
    description: 'Express API with TypeScript',
  },
  servers: [
    {
      url: `${process.env.HOST || 'https://localhost:3003'}`,
    },
  ]
};
const swaggerOptions = {
  swaggerDefinition,
  apis: ['./src/routes/*.ts']
}

const swaggerDocs = swaggerJsDoc(swaggerOptions);

export const setupSwagger = (app: Express) => {
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
};