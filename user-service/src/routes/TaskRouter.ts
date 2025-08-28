import { Router } from 'express';
import { taskController } from '../services/task/TaskController';
import { hasPermission } from '../middlewares/checkPermission';
import { PERMISSIONS } from '../constants/PermissionConstant';

const taskRouter = Router();
/**
 * @swagger
 * /api/task:
 *   post:
 *     summary: Create a task
 *     tags: [Task]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 required: true
 *               description:
 *                 type: string
 *                 required: false
 *               action:
 *                 type: string
 *                 example: "['GEN_SQL']"
 *                 required: false
 *               template:
 *                 type: string
 *                 required: false
 *               configuration:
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
taskRouter.post('/', hasPermission(PERMISSIONS.WRITE_TASK), taskController.createTask)

/**
 * @swagger
 * /api/task/{id}:
 *   put:
 *     summary: Update a task
 *     tags: [Task]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of task to update
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 required: true
 *               description:
 *                 type: string
 *                 required: false
 *               action:
 *                 type: string
 *                 example: "['GEN_SQL']"
 *                 required: false
 *               template:
 *                 type: string
 *                 required: false
 *               configuration:
 *                 type: string
 *                 required: false
 *     responses:
 *       200:
 *         description: Updated successfully
 *       404:
 *         description: Task not found.
 *       500:
 *         description: Error updating task
 */
taskRouter.put('/:id', hasPermission(PERMISSIONS.WRITE_TASK), taskController.updateTask)

/**
 * @swagger
 * /api/task/search:
 *   get:
 *     summary: Get task by filter
 *     tags: [Task]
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
 *     responses:
 *       200:
 *         description: List of features retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 */
taskRouter.get('/search', hasPermission(PERMISSIONS.READ_TASK), taskController.search)

/**
 * @swagger
 * /api/task/{id}:
 *   get:
 *     summary: Get a task by ID
 *     tags: [Task]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of task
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
 *         description: Task not found.
 *       500:
 *         description: Error retrieving
 */
taskRouter.get('/:id', hasPermission(PERMISSIONS.READ_TASK), taskController.getTaskById)

/**
 * @swagger
 * /api/task/{id}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Task]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the task to delete
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: Task not found.
 *       500:
 *         description: Error deleting
 */
taskRouter.delete('/:id', hasPermission(PERMISSIONS.WRITE_TASK), taskController.deleteTaskById)

export default taskRouter;