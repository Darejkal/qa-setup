import { apiRequest, apiUpload, apiIndexing, apiHistory, END_POINT } from 'apis/apiFile';
import { getUser } from "services/localStorage";

const listByKbId = (kbId) => {
  // return apiRequest.get(END_POINT.LIST);
  // const savedUser = getUser();
  // const parseUser = JSON.parse(savedUser);
  const url = `${END_POINT.LIST_AUTH}?page=1&size=9999&key=UPLOAD_FILE&kbId=${kbId}`;
  return apiHistory.get(url);
};

const saveFile = (fileName, kbSelect) => {
  // return apiRequest.get(END_POINT.LIST);
  const savedUser = getUser();
  const parseUser = JSON.parse(savedUser);
  const body = {
    "key": "UPLOAD_FILE",
    "value": fileName,
    "timestamp": new Date().toISOString(),
    'kbId': kbSelect.id
  }

  return apiHistory.post(`${END_POINT.UPLOAD_AUTH}`, body);
};

const upload = (formData, KBSelect) => {
  return apiUpload.post(`${END_POINT.UPLOAD}?space_id=KB_${KBSelect.id}`, formData);
};
const deleteFile = (fileName, kbId) => {
  const form = { filename: fileName, space_id: 'KB_' + kbId };
  return apiRequest.post(`${END_POINT.DELETE}`, form);
}
const deleteFileById = (id) => {
  return apiHistory.delete(`${END_POINT.UPLOAD_AUTH}/${id}`);
}
const taskStatus = (taskId, KBSelect) => {
  return apiRequest.get(`${END_POINT.TASK_STATUS}/${taskId}?space_id=KB_${KBSelect.id}`);
}
const indexing = () => {
  const params = {
    "is_resume_run": false,
    "is_update_run": false,
    "is_overwrite_run": true
  }
  return apiIndexing.post(`${END_POINT.INDEXING}`, params);
}
const getSttIndexing = (taskId) => {
  return apiIndexing.get(`${END_POINT.STATUS_INDEXING}/${taskId}`);
}
const FileService = {
  upload,
  listByKbId,
  saveFile,
  deleteFile,
  deleteFileById,
  taskStatus,
  indexing,
  getSttIndexing,
};

export default FileService;
