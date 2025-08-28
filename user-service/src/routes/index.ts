import { Router } from 'express';
import permissionRoleRouter from './PermissionRoleRouter';
import userChatHistoryRouter from './UserChatHistoryRouter';
import userFilesHistoryRouter from './UserFilesHistoryRouter';
import taskRouter from './TaskRouter';
import kbRouter from './KBRouter';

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
router.use('/roles', permissionRoleRouter);
router.use('/user-chat-history', userChatHistoryRouter);
router.use('/user-files-history', userFilesHistoryRouter);
router.use('/task', taskRouter);
router.use('/kb', kbRouter);

export default router;