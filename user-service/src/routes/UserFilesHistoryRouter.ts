import { Router } from 'express';
import { userFilesHistoryController } from '../services/user_files/UserFilesHistoryController';
import { hasPermission } from '../middlewares/checkPermission';
import { PERMISSIONS } from '../constants/PermissionConstant';
const userFilesHistoryRouter = Router();
/**
 * @swagger
 * /api/user-files-history:
 *   post:
 *     summary: Create one files history
 *     tags: [UserFilesHistory]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "607485ac-0581-49df-bc62-4f192541586c"
 *               key:
 *                 type: string
 *                 required: true
 *               kbId:
 *                 type: integer
 *                 required: false
 *               value:
 *                 type: object
 *                 required: true
 *               timestamp:
 *                 type: string
 *                 example: "2025-02-20T07:20:49.935Z"
 *     responses:
 *       200:
 *         description: Created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *       400:
 *         description: Bad request, validation errors
 */
userFilesHistoryRouter.post('/', hasPermission(PERMISSIONS.WRITE_FILES), userFilesHistoryController.createUserFilesHistory)

/**
 * @swagger
 * /api/user-files-history/search:
 *   get:
 *     summary: Get files history by filter
 *     tags: [UserFilesHistory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start
 *         description: The page index for the items.
 *         schema:
 *           type: integer
 *       - in: query
 *         name: size
 *         description: The number of items to retrieve.
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sorting
 *         description: The number of items to retrieve.
 *         schema:
 *           type: string
 *           example: '[{"id":"timestamp","desc":true}]'
 *       - in: query
 *         name: userId
 *         description: The number of items to retrieve.
 *         schema:
 *           type: string
 *           example: "607485ac-0581-49df-bc62-4f192541586c"
 *       - in: query
 *         name: key
 *         description: key to retrieve.
 *         schema:
 *           type: string
 *           example: "DOCUMENT"
 *       - in: query
 *         name: kbId
 *         description: kbId to retrieve.
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: List of features retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 */
userFilesHistoryRouter.get('/search', hasPermission(PERMISSIONS.READ_FILES), userFilesHistoryController.search)

/**
 * @swagger
 * /api/user-files-history/{id}:
 *   delete:
 *     summary: Delete a user file history
 *     tags: [UserFilesHistory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the user file history to delete
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: User file history not found.
 *       500:
 *         description: Error deleting
 */
userFilesHistoryRouter.delete('/:id', hasPermission(PERMISSIONS.WRITE_FILES), userFilesHistoryController.deleteUserFilesHistoryById)

export default userFilesHistoryRouter;