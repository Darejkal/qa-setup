import { Router } from 'express';
import { userChatHistoryController } from '../services/user_chat_history/UserChatHistoryController';

const userChatHistoryRouter = Router();
/**
 * @swagger
 * /api/user-chat-history:
 *   post:
 *     summary: Create one chat history
 *     tags: [UserChatHistory]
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
 *                 required: false
 *               message:
 *                 type: object
 *                 required: true
 *               timestamp:
 *                 type: string
 *                 example: "2025-02-20T07:20:49.935Z"
 *               isLike:
 *                 type: boolean
 *                 example: false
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
userChatHistoryRouter.post('/', userChatHistoryController.createUserChatHistory)

/**
 * @swagger
 * /api/user-chat-history/{id}:
 *   put:
 *     summary: Update a chat history
 *     tags: [UserChatHistory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of chat history to update
 *         schema:
 *           type: integer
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
 *                 required: false
 *               message:
 *                 type: object
 *               timestamp:
 *                 type: string
 *                 example: "2025-02-20T07:20:49.935Z"
 *               isLike:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: Updated successfully
 *       404:
 *         description: Chat history not found.
 *       500:
 *         description: Error updating chat history
 */
userChatHistoryRouter.put('/:id', userChatHistoryController.updateUserChatHistory)

/**
 * @swagger
 * /api/user-chat-history/search:
 *   get:
 *     summary: Get chat history by filter
 *     tags: [UserChatHistory]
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
 *           example: "MESSAGE"
 *       - in: query
 *         name: isLike
 *         description: isLike
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: List of features retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 */
userChatHistoryRouter.get('/search', userChatHistoryController.search)

/**
 * @swagger
 * /api/user-chat-history/{id}:
 *   get:
 *     summary: Get a chat history by ID
 *     tags: [UserChatHistory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of chat history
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
 *         description: Chat history not found.
 *       500:
 *         description: Error retrieving
 */
userChatHistoryRouter.get('/:id', userChatHistoryController.getUserChatHistoryById)

/**
 * @swagger
 * /api/user-chat-history/{id}:
 *   delete:
 *     summary: Delete a chat history
 *     tags: [UserChatHistory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the chat history to delete
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: Chat history not found.
 *       500:
 *         description: Error deleting
 */
userChatHistoryRouter.delete('/:id', userChatHistoryController.deleteUserChatHistoryById)

export default userChatHistoryRouter;