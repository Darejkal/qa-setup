import { KBService } from './KBService';
import { convertBigIntToString } from '../utils';
import { CustomError } from '../error-handler';
import { getSearchModel, searchModelDefault } from '../Filtering/utils';
import { ERROR_CODES, ERROR_STATUS } from '../../constants/ErrorCodeConstant';
const kbService = KBService.getInstance();

export const kbController = {
  createKB: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { taskId, name, description } = req.body

      const kbData = {
        taskId, name, description
      }
      const newKB = await kbService.createKB(companyName, kbData)

      const jsonString = convertBigIntToString(newKB);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  updateKB: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const { id } = req.params;
      const { taskId, name, description } = req.body

      const kbData = {
        taskId, name, description
      }
      const updatedChatHistory = await kbService.updateKB(companyName, Number(id), kbData)

      const jsonString = convertBigIntToString(updatedChatHistory);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getKBById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params

      const kb = await kbService.getKBById(companyName, Number(id))

      if (!kb) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.KB_NOT_FOUND, 'KB not found.')
      }
      const jsonString = convertBigIntToString(kb)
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
      const { taskId } = req.query
      const filter = {
        taskId: Number(taskId)
      }
      const kbs = await kbService.search(companyName, searchModel, filter)

      const jsonString = convertBigIntToString(kbs)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  deleteKBById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const curChatHistory = await kbService.getKBById(companyName, Number(id))
      if (!curChatHistory) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.KB_NOT_FOUND, 'KB not found.')
      }

      await kbService.deleteKBById(companyName, Number(id))

      res.status(200).json({ message: 'Deleted successfully' })
    } catch (error) {
      next(error);
    }
  }
}