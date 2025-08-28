import { Router } from 'express';
import { permissionRoleController } from '../services/permission_role/PermissionRoleController';
import { checkPermission, hasPermission } from '../middlewares/checkPermission';
import { PERMISSIONS } from '../constants/PermissionConstant';

const permissionRoleRouter = Router();
/**
 * @swagger
 * /api/roles/permissions:
 *   post:
 *     summary: Create a permission
 *     tags: [Permission definition]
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
 *               value:
 *                 type: string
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
permissionRoleRouter.post('/permissions', checkPermission('isSuperAdmin'), permissionRoleController.createPermission)

/**
 * @swagger
 * /api/roles/permissions/{id}:
 *   put:
 *     summary: Update a permission
 *     tags: [Permission definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of permission to update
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
 *               description:
 *                 type: string
 *               link:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated successfully
 *       404:
 *         description: The permission with ID ${id} does not exist.
 *       500:
 *         description: Error updating permission
 */
permissionRoleRouter.put('/permissions/:id', checkPermission('isSuperAdmin'), permissionRoleController.updatePermission)

/**
 * @swagger
 * /api/roles/permissions/{id}:
 *   get:
 *     summary: Get a permission by ID
 *     tags: [Permission definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of permission
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Permission retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 value:
 *                   type: string
 *       404:
 *         description: The permission with ID ${id} does not exist.
 *       500:
 *         description: Error retrieving permission
 */
permissionRoleRouter.get('/permissions/:id', permissionRoleController.getPermissionById)

/**
 * @swagger
 * /api/roles/permissions:
 *   get:
 *     summary: Get all permissions
 *     tags: [Permission definition]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of permissions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   description:
 *                     type: string
 *                   value:
 *                     type: string
 */
permissionRoleRouter.get('/permissions', permissionRoleController.getAllPermission)

/**
 * @swagger
 * /api/roles/permissions/{id}:
 *   delete:
 *     summary: Delete a permission
 *     tags: [Permission definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the permission to delete
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: The permission with ID ${id} does not exist.
 *       500:
 *         description: Error deleting permission
 */
permissionRoleRouter.delete('/permissions/:id', checkPermission('isSuperAdmin'), permissionRoleController.deletePermissionById)

//#region =============User definition==========
/**
 * @swagger
 * /api/roles/users:
 *   post:
 *     tags:
 *       - Users definition
 *     summary: Assign roles to user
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
 *                 example: 711ea7e2-4156-42f9-bdfc-0853e8a2deae
 *                 required: true
 *               roleIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["711ea7e2-4156-42f9-bdfc-0853e8a2deae"]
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
 *       400:
 *         description: Error assign role to user
 *       500:
 *         description: Internal server error
 */
permissionRoleRouter.post('/users', hasPermission(PERMISSIONS.WRITE_USERS), permissionRoleController.createUserRoles)

/**
 * @swagger
 * /api/roles/users:
 *   put:
 *     tags:
 *       - Users definition
 *     summary: Update assign role to user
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
 *                 example: 711ea7e2-4156-42f9-bdfc-0853e8a2deae
 *                 required: true
 *               roleIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["711ea7e2-4156-42f9-bdfc-0853e8a2deae"]
 *     responses:
 *       200:
 *         description: Updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Updated successfully
 *                 data:
 *                   type: object
 *       400:
 *         description: Error creating role
 *       500:
 *         description: Internal server error
 */
permissionRoleRouter.put('/users', hasPermission(PERMISSIONS.WRITE_USERS), permissionRoleController.updateUserRoles)

/**
 * @swagger
 * /api/roles/users/{id}:
 *   get:
 *     summary: Get roles by userId
 *     tags: [Users definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of user
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *                 type: object
 */
permissionRoleRouter.get('/users/:id', permissionRoleController.getUserRolesByUserId)
//#endregion =============User definition==========

//#region =============Roles definition==========
/**
 * @swagger
 * /api/roles:
 *   post:
 *     tags:
 *       - Roles definition
 *     summary: Create a new role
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
 *                 example: Admin
 *                 required: true
 *               description:
 *                 type: string
 *               permissionIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1, 2, 3]
 *     responses:
 *       200:
 *         description: Created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       400:
 *         description: Error creating role
 *       500:
 *         description: Internal server error
 */
permissionRoleRouter.post('/', hasPermission(PERMISSIONS.WRITE_ROLES), permissionRoleController.createRole)

/**
 * @swagger
 * /api/roles/{id}:
 *   put:
 *     tags:
 *       - Roles definition
 *     summary: Update a role
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the role to delete
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Admin
 *                 required: true
 *               description:
 *                 type: string
 *               permissionIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1, 2, 3]
 *     responses:
 *       200:
 *         description: Updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Updated successfully
 *                 data:
 *                   type: object
 *       400:
 *         description: Error creating role
 *       500:
 *         description: Internal server error
 */
permissionRoleRouter.put('/:id', hasPermission(PERMISSIONS.WRITE_ROLES), permissionRoleController.updateRole)

/**
 * @swagger
 * /api/roles/{id}:
 *   get:
 *     summary: Get a role
 *     tags: [Roles definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the role to delete
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *                 type: object
 */
permissionRoleRouter.get('/:id', hasPermission(PERMISSIONS.READ_ROLES), permissionRoleController.getRoleById)

/**
 * @swagger
 * /api/roles:
 *   get:
 *     summary: Get all roles
 *     tags: [Roles definition]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of roles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   features:
 *                     type: array
 *                     items:
 *                       type: object
 */
permissionRoleRouter.get('/', hasPermission(PERMISSIONS.READ_ROLES), permissionRoleController.getAllRoles)

/**
 * @swagger
 * /api/roles/{id}:
 *   delete:
 *     summary: Delete a role
 *     tags: [Roles definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the role to delete
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: The role with ID ${id} does not exist.
 *       500:
 *         description: Error deleting role
 */
permissionRoleRouter.delete('/:id', hasPermission(PERMISSIONS.WRITE_ROLES), permissionRoleController.deleteRoleById)

//#endregion =============Roles definition==========

export default permissionRoleRouter;