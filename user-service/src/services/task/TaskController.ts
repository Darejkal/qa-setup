import { TaskService } from './TaskService';
import { convertBigIntToString } from '../utils';
import { CustomError } from '../error-handler';
import { getSearchModel, searchModelDefault } from '../Filtering/utils';
import { ERROR_CODES, ERROR_STATUS } from '../../constants/ErrorCodeConstant';
const taskService = TaskService.getInstance();

export const taskController = {
  createTask: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { name, description, action, template, configuration } = req.body

      const taskData = {
        name, description, action, template, configuration
      }
      const newTask = await taskService.createTask(companyName, taskData)

      const jsonString = convertBigIntToString(newTask);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  updateTask: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const { id } = req.params;
      const { name, description, action, template, configuration } = req.body

      const taskData = {
        name, description, action, template, configuration
      }
      const updatedChatHistory = await taskService.updateTask(companyName, Number(id), taskData)

      const jsonString = convertBigIntToString(updatedChatHistory);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getTaskById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params

      const task = await taskService.getTaskById(companyName, Number(id))

      if (!task) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.TASK_NOT_FOUND, 'Task not found.')
      }
      const jsonString = convertBigIntToString(task)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  search: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const searchModel = getSearchModel(req);
      searchModelDefault(searchModel, 'id', false)
      const tasks = await taskService.search(companyName, searchModel)

      const jsonString = convertBigIntToString(tasks)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  deleteTaskById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const curChatHistory = await taskService.getTaskById(companyName, Number(id))
      if (!curChatHistory) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.TASK_NOT_FOUND, 'Task not found.')
      }

      await taskService.deleteTaskById(companyName, Number(id))

      res.status(200).json({ message: 'Deleted successfully' })
    } catch (error) {
      next(error);
    }
  }
}