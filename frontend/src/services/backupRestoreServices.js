import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const fetchAll = () => {
  return apiRequest.get(`${ENDPOINTS.BACKUP_RESTORE.BACKUP}?page=1&size=1000000`);
};
const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.BACKUP_RESTORE.DELETE_BY_ID}/${id}`);
};
const backup = (data) => {
  return apiRequest.post(ENDPOINTS.BACKUP_RESTORE.BACKUP, data);
};
const restore = (data) => {
  return apiRequest.post(ENDPOINTS.BACKUP_RESTORE.RESTORE, data);
};
const backupRestoreService = {
  fetchAll,
  deleteById,
  backup,
  restore,
};

export default backupRestoreService;
