import { UserFilesHistoryService } from './UserFilesHistoryService';
import { convertBigIntToString } from '../utils';
import { CustomError } from '../error-handler';
import { getSearchModel, searchModelDefault } from '../Filtering/utils';
import { ERROR_CODES, ERROR_STATUS } from '../../constants/ErrorCodeConstant';
const userFilesHistoryService = UserFilesHistoryService.getInstance();

export const userFilesHistoryController = {
    createUserFilesHistory: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { userId, key, kbId, value, timestamp } = req.body

      const filesHistoryData = {
        userId, key, kbId, value,
        timestamp: timestamp || new Date()
      }

      // Check if existed
      const isExisted = await userFilesHistoryService.findUserFilesHistoryByFilter(companyName, {
        userId, key
      })
      let newFilesHistory;
      if (key === "UPLOAD_FILE" || !isExisted) {
        newFilesHistory = await userFilesHistoryService.createUserFilesHistory(filesHistoryData, companyName);
      } else {
        newFilesHistory = await userFilesHistoryService.updateUserFilesHistory({ userId, key }, filesHistoryData, companyName);
      }
      const jsonString = convertBigIntToString(newFilesHistory);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  search: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const searchModel = getSearchModel(req);
      const { userId, key, kbId } = req.query
      const filters = {
        userId, key, kbId
      }
      searchModelDefault(searchModel, 'timestamp', true)
      const userFilesHistories = await userFilesHistoryService.search(searchModel, filters, companyName)

      const jsonString = convertBigIntToString(userFilesHistories)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  deleteUserFilesHistoryById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const curFilesHistory = await userFilesHistoryService.getUserFilesHistoryById(id, companyName)
      if (!curFilesHistory) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.FILES_HISTORY_NOT_FOUND, 'User file history not found.')
      }

      await userFilesHistoryService.deleteUserFilesHistoryById(id, companyName)

      res.status(200).json({ message: 'Deleted successfully' })
    } catch (error) {
      next(error);
    }
  }
}