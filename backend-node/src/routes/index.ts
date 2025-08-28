import { Router } from 'express';
import featureRoleRouter from './FeatureRoleRouter';

const router = Router();

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *       description: Enter your bearer token in the format **Bearer {token}**
 * 
 * security:
 *   - BearerAuth: []
 */
router.use('/roles', featureRoleRouter);

export default router;