import { Router } from 'express';
import { kbController } from '../services/kb/KBController';
import { hasPermission } from '../middlewares/checkPermission';
import { PERMISSIONS } from '../constants/PermissionConstant';

const kbRouter = Router();
/**
 * @swagger
 * /api/kb:
 *   post:
 *     summary: Create a kb
 *     tags: [KB]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               taskId:
 *                 type: integer
 *                 required: true
 *               name:
 *                 type: string
 *                 required: true
 *               description:
 *                 type: string
 *                 required: false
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
kbRouter.post('/', hasPermission(PERMISSIONS.WRITE_KB), kbController.createKB)

/**
 * @swagger
 * /api/kb/{id}:
 *   put:
 *     summary: Update a kb
 *     tags: [KB]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of kb to update
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               taskId:
 *                 type: integer
 *                 required: false
 *               name:
 *                 type: string
 *                 required: false
 *               description:
 *                 type: string
 *                 required: false
 *     responses:
 *       200:
 *         description: Updated successfully
 *       404:
 *         description: KB not found.
 *       500:
 *         description: Error updating KB
 */
kbRouter.put('/:id', hasPermission(PERMISSIONS.WRITE_KB), kbController.updateKB)

/**
 * @swagger
 * /api/kb/search:
 *   get:
 *     summary: Get kb by filter
 *     tags: [KB]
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
 *           example: '[{"id":"id","desc":false}]'
 *       - name: taskId
 *         in: query
 *         description: ID of task
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of features retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 */
kbRouter.get('/search', hasPermission(PERMISSIONS.READ_KB), kbController.search)

/**
 * @swagger
 * /api/kb/{id}:
 *   get:
 *     summary: Get a kb by ID
 *     tags: [KB]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of kb
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       404:
 *         description: KB not found.
 *       500:
 *         description: Error retrieving
 */
kbRouter.get('/:id', hasPermission(PERMISSIONS.READ_KB), kbController.getKBById)

/**
 * @swagger
 * /api/kb/{id}:
 *   delete:
 *     summary: Delete a kb
 *     tags: [KB]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the kb to delete
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: KB not found.
 *       500:
 *         description: Error deleting
 */
kbRouter.delete('/:id', hasPermission(PERMISSIONS.WRITE_KB), kbController.deleteKBById)

export default kbRouter;