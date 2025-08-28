import { Router } from 'express';
import { featureRoleController } from '../modules/feature_role/FeatureRoleController';
import { validateFeature, validateSubFeature, validateRequest } from '../modules/feature_role/FeatureRoleValidate';
import checkPermission from '../middlewares/checkPermission'

const featureRoleRouter = Router();
/**
 * @swagger
 * /api/roles/features:
 *   post:
 *     summary: Create one features and sub-feature
 *     tags: [Features definition]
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
 *               link:
 *                 type: string
 *               subFeatures:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     description:
 *                       type: string
 *                     link:
 *                       type: string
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
featureRoleRouter.post('/features', checkPermission('isSuperAdmin'), validateFeature, validateRequest, featureRoleController.createFeatures)

/**
 * @swagger
 * /api/roles/features/{id}:
 *   put:
 *     summary: Update a feature
 *     tags: [Features definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of feature to update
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
 *         description: The feature with ID ${id} does not exist.
 *       500:
 *         description: Error updating feature
 */
featureRoleRouter.put('/features/:id', checkPermission('isSuperAdmin'), featureRoleController.updateFeature)

/**
 * @swagger
 * /api/roles/features/{id}:
 *   get:
 *     summary: Get a feature by ID
 *     tags: [Features definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of feature
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Feature retrieved successfully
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
 *                 subFeatures:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *       404:
 *         description: The feature with ID ${id} does not exist.
 *       500:
 *         description: Error retrieving feature
 */
featureRoleRouter.get('/features/:id', featureRoleController.getFeatureById)

/**
 * @swagger
 * /api/roles/features:
 *   get:
 *     summary: Get all features
 *     tags: [Features definition]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of features retrieved successfully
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
 *                   subFeatures:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         name:
 *                           type: string
 *                         description:
 *                           type: string
 */
featureRoleRouter.get('/features', featureRoleController.getAllFeatures)

/**
 * @swagger
 * /api/roles/features/{id}:
 *   delete:
 *     summary: Delete a feature
 *     tags: [Features definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of the feature to delete
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: The feature with ID ${id} does not exist.
 *       500:
 *         description: Error deleting feature
 */
featureRoleRouter.delete('/features/:id', checkPermission('isSuperAdmin'), featureRoleController.deleteFeatureById)

/**
 * @swagger
 * /api/roles/features/sub:
 *   post:
 *     summary: Create a new subFeature
 *     tags: [Features definition]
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
 *                 example: New SubFeature
 *                 required: true
 *               description:
 *                 type: string
 *                 example: Description of the new subfeature
 *               link:
 *                 type: string
 *                 example: http://example.com
 *               featureId:
 *                 type: integer
 *                 example: 1
 *                 required: true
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
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     description:
 *                       type: string
 *                     link:
 *                       type: string
 *                     featureId:
 *                       type: integer
 *       404:
 *         description: Feature not found
 */
featureRoleRouter.post('/features/sub', checkPermission('isSuperAdmin'), validateSubFeature, validateRequest, featureRoleController.createSubFeature)

/**
 * @swagger
 * /api/roles/features/sub/{id}:
 *   put:
 *     summary: Update a sub feature
 *     tags: [Features definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of sub feature to update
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
 *         description: The sub-feature with ID ${id} does not exist.
 *       500:
 *         description: Error updating sub-feature
 */
featureRoleRouter.put('/features/sub/:id', checkPermission('isSuperAdmin'), featureRoleController.updateSubFeature)

/**
 * @swagger
 * /api/roles/features/sub/{id}:
 *   delete:
 *     summary: Delete a sub-feature
 *     tags: [Features definition]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID of sub-feature to delete
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: The sub-feature with ID ${id} does not exist.
 *       500:
 *         description: Error deleting sub-feature
 */
featureRoleRouter.delete('/features/sub/:id', checkPermission('isSuperAdmin'), featureRoleController.deleteSubFeatureById)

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
 *               featureIds:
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
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: Admin
 *                     features:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 1
 *                           name:
 *                             type: string
 *                             example: Feature 1
 *       400:
 *         description: Error creating role
 *       500:
 *         description: Internal server error
 */
featureRoleRouter.post('/', checkPermission('isSuperAdmin'), validateFeature, validateRequest, featureRoleController.createRole)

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
 *               featureIds:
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
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: Admin
 *                     features:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 1
 *                           name:
 *                             type: string
 *                             example: Feature 1
 *       400:
 *         description: Error creating role
 *       500:
 *         description: Internal server error
 */
featureRoleRouter.put('/:id', checkPermission('isSuperAdmin'), featureRoleController.updateRole)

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
featureRoleRouter.get('/:id', featureRoleController.getRoleById)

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
featureRoleRouter.get('/', featureRoleController.getAllRoles)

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
featureRoleRouter.delete('/:id', checkPermission('isSuperAdmin'), featureRoleController.deleteRoleById)

//#endregion =============Roles definition==========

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
featureRoleRouter.post('/users', checkPermission('isSuperAdmin'), featureRoleController.createUserRoles)

/**
 * @swagger
 * /api/roles/users/{id}:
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
featureRoleRouter.put('/users/:id', checkPermission('isSuperAdmin'), featureRoleController.updateUserRoles)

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
featureRoleRouter.get('/users/:id', featureRoleController.getUserRolesByUserId)
//#endregion =============User definition==========

export default featureRoleRouter;