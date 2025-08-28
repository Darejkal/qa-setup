import { UserChatHistoryService } from './UserChatHistoryService';
import { convertBigIntToString } from '../utils';
import { CustomError } from '../error-handler';
import { getSearchModel, searchModelDefault } from '../Filtering/utils';
import { ERROR_CODES, ERROR_STATUS } from '../../constants/ErrorCodeConstant';
const userChatHistoryService = UserChatHistoryService.getInstance();

export const userChatHistoryController = {
    createUserChatHistory: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { userId, key, message, timestamp, isLike } = req.body

      const chatHistoryData = {
        userId,
        key,
        message,
        timestamp: timestamp || new Date(),
        isLike
      }
      const newChatHistory = await userChatHistoryService.createUserChatHistory(chatHistoryData, companyName);

      const jsonString = convertBigIntToString(newChatHistory);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  updateUserChatHistory: async (req, res, next) => {
    const { id } = req.params;
    try {
      const companyName = req.authorizedUser?.company;
      const { userId, key, message, timestamp, isLike } = req.body

      const chatHistoryData = {
        userId,
        key,
        message,
        timestamp: timestamp || new Date(),
        isLike
      }
      const updatedChatHistory = await userChatHistoryService.updateUserChatHistory(id, chatHistoryData, companyName)

      const jsonString = convertBigIntToString(updatedChatHistory);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getUserChatHistoryById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params

      const userChatHistory = await userChatHistoryService.getUserChatHistoryById(id, companyName)

      if (!userChatHistory) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.CHAT_HISTORY_NOT_FOUND, 'Chat history not found.')
      }
      const jsonString = convertBigIntToString(userChatHistory)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  search: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const searchModel = getSearchModel(req);
      const { userId, key, isLike } = req.query
      const filters = {
        userId, key, isLike
      }
      searchModelDefault(searchModel, 'timestamp', true)
      const userChatHistories = await userChatHistoryService.search(searchModel, filters, companyName)

      const jsonString = convertBigIntToString(userChatHistories)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  deleteUserChatHistoryById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const curChatHistory = await userChatHistoryService.getUserChatHistoryById(id, companyName)
      if (!curChatHistory) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.CHAT_HISTORY_NOT_FOUND, 'Chat history not found.')
      }

      await userChatHistoryService.deleteUserChatHistoryById(id, companyName)

      res.status(200).json({ message: 'Deleted successfully' })
    } catch (error) {
      next(error);
    }
  }
}